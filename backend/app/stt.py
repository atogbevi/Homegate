from faster_whisper import WhisperModel


model = WhisperModel(
    "small",
    device="cpu",
    compute_type="int8"
)

def transcribe_audio(audio_path: str):
    segments, info = model.transcribe(
        audio_path,
        language="fr",
        beam_size=5,
        vad_filter=True,
        condition_on_previous_text=False,
    )

    transcript = " ".join(
        segment.text.strip() for segment in segments
    )

    return {
        "transcript": transcript,
        "language": info.language,
        "duration": info.duration
    }


