import wave
from piper_tts import PiperVoice

voice = PiperVoice.load("voices/fr_FR-siwis-medium.onnx")

# Texte que Kora devra prononcer
text = (
    "Bonjour, je suis Kora, l'assistante virtuelle de cette maison. "
    "Je suis là pour recueillir votre message. "
    "Est-ce que je peux vous aider ?"
)

# Générer l'audio
with wave.open("test_kora.wav", "wb") as wav_file:
    voice.synthesize_wav(text, wav_file)

print("Audio généré avec succès: test_kora.wav")