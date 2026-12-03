import os

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

# Structure attendue en sortie
class VisitorExtract(BaseModel):
    visitor_name: str | None
    target_resident: str | None
    visit_reason: str | None
    message: str | None

# Instructions données aux modèle
SYSTEM_PROMPT = """
    Tu es Kora, l'assistant de HOMEGATE.

    Analyse les transcriptions des messages laissés par les visiteurs.

    Extrais :
    - Le nom du visiteur.
    - La personne recherchée.
    - Le motif de la visite.
    - Le message à transmettre.

    Règles :
    - Extrais uniquement les informations présentes dans la transcription.
    - N'invente aucune information et ne formule aucune supposition.
    - Distingue le motif du message complémentaire.
    - Conserve fidèlement le sens des propos.
    - Si une information est absente ou incertaine, utilise null.
    - Ne transforme pas les indications temporelles relatives en dates absolues.
    - Ne complète pas les informations manquantes.
"""


def analyze_message(transcript: str):
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=transcript,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=VisitorExtract,
        )
    )

    return response.parsed.model_dump()


