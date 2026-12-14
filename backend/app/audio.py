import os
import tempfile

from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

from app.tts import synthesize_speech

def create_audio_response(text:str):
    """
    Génère un fichier audio temporaire à partir d'un texte
    et prépare sa transmission au client.
    """

    temp_file = tempfile.NamedTemporaryFile(
        suffix=".wav",
        delete=False,
    )

    temp_path = temp_file.name
    temp_file.close()

    try:
        synthesize_speech(text, temp_path)

        return FileResponse(
            path=temp_path,
            media_type="audio/wav",
            filename="kora.wav",
            background=BackgroundTask(os.remove, temp_path)
        )
    
    except Exception:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        
        raise