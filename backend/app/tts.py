import wave
from pathlib import Path
from piper_tts import PiperVoice

# Chemin vers le modèle vocal
BASE_DIR = Path(__file__).resolve().parent.parent
VOICE_PATH = BASE_DIR / "voices" / "fr_FR-siwis-medium.onnx"

# Chargement du modèle vocal une seule fois
voice = PiperVoice.load(str(VOICE_PATH))

def synthesize_speech(text: str, output_path: str) -> None:
   """
   Convertir un texte en fichier audio wav avec Piper
   """
   with wave.open(output_path, "wb") as wav_file:
    voice.synthesize_wav(text, wav_file)