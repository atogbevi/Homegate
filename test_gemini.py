from app.llm import analyze_message

transcript = (
    "Bonjour, c'est Afi. Je viens pour la réunion. "
    "Dites à Madame Akossiwa que finalement, ce sera "
    "à 15 heures, comme elle l'avait proposé."
)

result = analyze_message(transcript)

print(result)