
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.conversation import Conversation


app = FastAPI(
    title="HOMEGATE API",
    description="Smart Visitor Reception System",
    version="0.2.0"
)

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

    return conversation


@app.get("/")
def home():
    return {
        "message": "Welcome to HOMEGATE!",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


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


@app.post("/conversation/consent")
def answer_consent(request: ConsentRequest):
    conversation = get_session(request.session_id)

    return conversation.answer_consent(request.accepted)


@app.post("/conversation/message")
def submit_message(request: MessageRequest):
    conversation = get_session(request.session_id)

    return conversation.submit_message(request.transcript)


@app.post("/conversation/confirm")
def confirm_message(request: ConfirmationRequest):
    conversation = get_session(request.session_id)

    return conversation.confirm_message(request.confirmed)
