import os

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key)

# Structure attendue en sortie
class VisitorAnalysis(BaseModel):
    visitor_name: str | None
    target_resident: str | None
    visit_reason: str | None
    message: str | None
    spoken_summary: str 

# Instructions données aux modèle
SYSTEM_PROMPT = """
    Tu es Kora, l'assistant intelligent du système HOMEGATE, une application de réception automatisée des visiteurs d'une maison.
    Lorsque les occupants sont absents, HOMEGATE permet aux visiteurs de laisser un message qui sera transmis aux occupants via un tableau de bord et, éventuellement, des notifications.

    Tu analyses les transcriptions des messages laissés par les visiteurs.

    Ta mission comporte deux parties.

    PARTIE 1 : EXTRACTION

    Extrais les informations suivantes :
    - Le nom du visiteur.
    - La personne recherchée.
    - Le motif de la visite.
    - Le message complémentaire à transmettre.

    PARTIE 2 : REFORMULATION

    Rédige un résumé naturel, fluide et concis de la visite.
    Ce résumé sera prononcé à voix haute par Kora grâce à un modèle de synthèse vocale afin que
    le visiteur puisse vérifier que ses propos ont été compris.

    RÈGLES GÉNÉRALES :
    - Utilise uniquement les informations présentes dans la transcription.
    - N'invente aucune information et ne formule aucune supposition.
    - Distingue le motif de la visite du message complémentaire.
    - Conserve fidèlement le sens des propos.
    - Si une information est absente ou incertaine, utilise null.
    - Ne transforme pas les indications temporelles relatives en dates absolues.
    - Ne complète jamais les informations manquantes.

    RÈGLES DE REFORMULATION :
    - Adresse-toi directement au visiteur en utilisant « vous ».
    - Emploie un ton amical mais respectueux.
    - Utilise un français naturel et conversationnel.
    - Reformule sans modifier le sens des propos.
    - Ne mentionne pas les informations absentes.
    - Ne présente jamais une information incertaine comme un fait.
    - Ne répète pas inutilement les mêmes informations.
    - S'il y a un message laissé à l'occupant, reformule-le de manière naturelle.
    - Commence toujours ta reformulation par "Si j'ai bien compris, ..."
    - Termine par une question demandant au visiteur de confirmer
    que le résumé est correct.
    - Une transcription imparfaite, hésitante ou partiellement bruitée reste exploitable.
    Résume alors uniquement les éléments compréhensibles, sans inventer le reste.
    - Réserve exactement "Désolé, je n'ai pas compris. Pouvez-vous répéter ?"
    au cas où la transcription ne contient aucune information exploitable.
    Dans ce seul cas, spoken_summary est cette phrase, sans "Si j'ai bien compris".
"""


def analyze_message(transcript: str):
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=transcript,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=VisitorAnalysis,
        )
    )

    return response.parsed.model_dump()