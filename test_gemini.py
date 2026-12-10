from app.llm import analyze_message
from datetime import datetime, timedelta, timezone
from app.conversation import Conversation
from app.sst import transcribe_audio

# Test de la fonction analyze_message

# transcript = transcribe_audio("test_audio.mp3")["transcript"]

transcript = (
    "Bonjour, c'est Afi. Je viens pour la réunion. "
    "Dites à Madame Akossiwa que finalement, "
    "ce sera à 15 heures, comme elle l'avait proposé."
)

result = analyze_message(transcript)

for key, value in result.items():
    print(f"{key} : {value}")



# Test de la fonction is_expired
# conversation = Conversation()
# conversation.last_activity = (
#     datetime.now(timezone.utc) - timedelta(minutes=31)
# )
# print(conversation.is_expired())

# conversation2 = Conversation()
# conversation2.last_activity = (
#     datetime.now(timezone.utc) - timedelta(minutes=10)
# )
# print(conversation2.is_expired())