from app.llm import analyze_message
from enum import Enum
from datetime import datetime, timezone

class ConversationState(str,Enum):
    IDLE = "idle"
    AWAITING_CONSENT = "awaiting_consent"
    AWAITING_MESSAGE = "awaiting_message"
    AWAITING_CONFIRMATION = "awaiting_confirmation"
    COMPLETED = "completed"
    DECLINED = "declined"

class Conversation:
    def __init__(self):
        self.state = ConversationState.IDLE
        self.transcript = None
        self.summary = None
        self.last_activity = datetime.now(timezone.utc)

    def update_activity(self):
        self.last_activity = datetime.now(timezone.utc)

    def start(self):
        if self.state != ConversationState.IDLE:
            raise ValueError("Une conversation est déjà en cours")
        
        self.update_activity()
        self.state = ConversationState.AWAITING_CONSENT

        return {
            "state": self.state,
            "message": (
                "Bonjour, je suis Kora, bienvenue. "
                "Les occupants ne sont malheureusement "
                "pas disponibles. Souhaitez-vous leur "
                "laisser un message ?"
            )
        }
    
    def answer_consent(self, accepted: bool):
        if self.state != ConversationState.AWAITING_CONSENT:
            raise ValueError("Réponse attendue")

        self.update_activity()

        if accepted:
            self.state = ConversationState.AWAITING_MESSAGE
            message = (
                "D'accord ! Donnez-moi votre nom, "
                "le motif de votre visite et tout "
                "autre message que vous souhaitez transmettre."
            )
        else:
            self.state = ConversationState.DECLINED
            message = (
                "Je comprends. Merci beaucoup pour votre visite."
                "N'hésitez pas à repasser plus tard ou à appeler les occupants."
                "À bientôt !"
            )
        return {
            "state": self.state,
            "message": message
        }
    
    def submit_message(self, transcript: str):
        if self.state != ConversationState.AWAITING_MESSAGE:
            raise ValueError("Le système n'attend pas de message")
        
        if not transcript.strip():
            raise ValueError("Le message ne peut pas être vide")
        

        # Résumé de la trancription du message par le LLM
        summary = analyze_message(transcript)
        self.update_activity()

        self.transcript = transcript
        self.summary = summary

        self.state = ConversationState.AWAITING_CONFIRMATION

        return {
            "state": self.state,
            "message": self.summary["spoken_summary"],
            "transcript": self.transcript,
            "summary": self.summary
        }
       

        # summary_text = (
        #     f"Votre nom : {self.summary['visitor_name'] or 'Non renseigné'}.\n"
        #     f"Personne recherchée : {self.summary['target_resident'] or 'Non renseignée'}.\n"
        #     f"Motif : {self.summary['visit_reason'] or 'Non renseigné'}.\n"
        #     f"Message : {self.summary['message'] or 'Aucun message complémentaire'}."
        # )

        # self.state = ConversationState.AWAITING_CONFIRMATION

        # return {
        #     "state": self.state,
        #     "message": "Voici ce que j'ai compris : \n" + summary_text,
        #     "transcript": self.transcript,
        #     "summary": self.summary
        # }

    def confirm_message(self, confirmed: bool):
        if self.state != ConversationState.AWAITING_CONFIRMATION:
            raise ValueError("Aucune confirmation n'est attendue.")

        self.update_activity()

        if confirmed:
            self.state = ConversationState.COMPLETED
            message = (
                "Ces informations ont bien été enregistrées. "
                "Merci beaucoup pour votre visite et à bientôt !"
            )
        else:
            self.state = ConversationState.AWAITING_MESSAGE
            self.transcript = None
            self.summary = None
            message = "Très bien. Vous pouvez reprendre votre message."

        return {
            "state": self.state,
            "message": message
        }

    def is_expired(self, timeout_minutes: int = 10):
        elapsed_time = datetime.now(timezone.utc) - self.last_activity
        return elapsed_time.total_seconds() > timeout_minutes * 60