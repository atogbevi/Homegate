import os
import tempfile

from uuid import uuid4
from av.error import InvalidDataError
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException, UploadFile, Depends, File
from pathlib import Path
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask
from fastapi.middleware.cors import CORSMiddleware

from app.conversation import Conversation, ConversationState
from app.database import engine, Base
from app import models
from sqlalchemy.orm import Session
from app.database import get_db
from app.crud import create_visit, get_visits
from app.schemas import VisitResponse
from app.stt import transcribe_audio
from app.tts import synthesize_speech
from app.schemas import SpeechRequest


app = FastAPI(
    title="HOMEGATE API",
    description="Smart Visitor Reception System",
    version="0.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

# Stockage temporaire des conversations
sessions: dict[str, Conversation] = {}


class ConsentRequest(BaseModel):
    session_id: str
    accepted: bool


class MessageRequest(BaseModel):
    session_id: str
    transcript: str


class ConfirmationRequest(BaseModel):
    session_id: str
    confirmed: bool


def get_session(session_id: str):
    conversation = sessions.get(session_id)

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation introuvable."
        )
    if conversation.is_expired(timeout_minutes=10):
        del sessions[session_id]

        raise HTTPException(
            status_code=410,
            detail="Cette conversation a expirée. Veuillez recommencer."
        )

    return conversation


# Endpoint de test
@app.get("/")
def home():
    return {
        "message": "Welcome to HOMEGATE!",
        "status": "running"
    }


# Endpoint de vérification de la santé du serveur
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Endpoint de démarrage de la conversation
@app.post("/conversation/start")
def start_conversation():
    session_id = str(uuid4())

    conversation = Conversation()
    sessions[session_id] = conversation

    result = conversation.start()

    return {
        "session_id": session_id,
        **result
    }


# Endpoint de réponse à la demande de consentement
@app.post("/conversation/consent")
def answer_consent(request: ConsentRequest):
    conversation = get_session(request.session_id)

    result = conversation.answer_consent(request.accepted)

    if conversation.state == ConversationState.DECLINED:
        del sessions[request.session_id]
    
    return result


# Endpoint de soumission du message
@app.post("/conversation/message")
def submit_message(request: MessageRequest):
    conversation = get_session(request.session_id)

    try:
        return conversation.submit_message(request.transcript)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail=(
                "Le serveur d'analyse est temporairement indisponible."
                "Veuillez réessayer."
            )
        )


# Endpoint de confirmation du message
@app.post("/conversation/confirm")
def confirm_message(
    request: ConfirmationRequest,
    db: Session = Depends(get_db)
):

    conversation = get_session(request.session_id)

    try:
        result = conversation.confirm_message(request.confirmed)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    if conversation.state == ConversationState.COMPLETED:
        try:
            visit = create_visit(
                db=db,
                visit_data=conversation.summary,
                transcript=conversation.transcript
            )
        
        except Exception:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail="Impossible d'enregistrer la visite."
            )

        del sessions[request.session_id]

        result["visit_id"] = visit.id
    
    return result

# Endpoint de récupération des visites
@app.get("/visits", response_model=list[VisitResponse])
def list_visits(db: Session = Depends(get_db)):
    return get_visits(db)


# Endpoint de transcription de l'audio
@app.post("/speech/transcribe")
async def transcribe_speech(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("audio/"):
        raise HTTPException(
            status_code=400,
            detail= 'Le fichier envoyé doit être un fichier audio.'
        )

    suffix = Path(file.filename or "recording.wav").suffix or ".wav"
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix,
        ) as temp_file:
            temp_path = temp_file.name

            while chunk := await file.read(1024 * 1024):
                temp_file.write(chunk)
        
        result = transcribe_audio(temp_path)

        if not result["transcript"].strip():
            raise HTTPException(
                status_code=400,
                detail= "Aucune parole n'a été détectée."
            )
        
        return result

    except HTTPException:
        raise

    except InvalidDataError:
        raise HTTPException(
            status_code=400,
            detail= "L'enregistrement audio est vide ou invalide."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail= "Impossible de transcrire cet enregistrement."
        )
    
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

        file.file.close()


# Endpoint de synthèse vocale
@app.post("/speech/synthesize")
def synthetize_speech_endpoint(request: SpeechRequest):
    text = request.text.strip()

    if not text:
        raise HTTPException(
            status_code=422,
            detail= "Le texte à prononcer ne peut pas être vide"
        )
    
     # Créer un fichier audio temporaire
    temp_file = tempfile.NamedTemporaryFile(
        suffix=".wav",
        delete=False
    )

    temp_path = temp_file.name
    temp_file.close()

    try:
        # Générer l'audio
        synthesize_speech(text, temp_path)

        # Retourner le fichier audio
        return FileResponse(
            path=temp_path,
            media_type="audio/wav",
            filename="kora.wav",
            background=BackgroundTask(os.remove, temp_path)
        )

    except Exception:
        if os.path.exists(temp_path):
            os.remove(temp_path)

        raise HTTPException(
            status_code=500,
            detail="Impossible de générer la réponse audio."
        )