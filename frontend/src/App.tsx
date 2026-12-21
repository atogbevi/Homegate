import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { conversationService } from "./services/conversationService";
import { audioService } from "./services/audioService";
import KoraAvatar from "./components/KoraAvatar";

function App() {
  const [isRinging, setIsRinging] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [koraMessage, setKoraMessage] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  const koraAudioRef = useRef<HTMLAudioElement | null>(null)
  const [isSpeaking, setIsSpeaking] = useState(false)

  const [conversationState, setConversationState] = useState<string | null>(null);
  

  // Fonction pour faire parler Kora
  const speakMessage = async (
    message: string,
    onFinished?: () => void
    ) => {
    let audioUrl: string | null = null;
  
    const cleanup = () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        audioUrl = null;
      }
  
      koraAudioRef.current = null;
      setIsSpeaking(false);
      onFinished?.();
    };
  
    try {
      setIsSpeaking(true);
  
      const audioBlob = await audioService.synthesize(message);
      audioUrl = URL.createObjectURL(audioBlob);
  
      const koraAudio = new Audio(audioUrl);
      koraAudioRef.current = koraAudio;
  
      koraAudio.onended = cleanup;
      koraAudio.onerror = () => {
        console.error("Erreur lors de la lecture de la voix de Kora.");
        cleanup();
      };
  
      await koraAudio.play();
    } catch (error) {
      console.error("Impossible de faire parler Kora :", error);
      cleanup();
    }
  };

  // Fonction pour gérer le clic sur la sonnette
  const handleRing = async () => {
    if (isRinging || isConnecting || isSpeaking) return
    setIsRinging(true);
    setKoraMessage("");

    try {
      if (!audioRef.current) {
        const audio = new Audio("/sounds/doorbell.mp3");

        audio.onended = async () => {
          setIsRinging(false);
          setIsConnecting(true);

          try {
            const response = await conversationService.start()
          
            setSessionId(response.session_id)
            setConversationState(response.state)
            setKoraMessage(response.message)
          
            // Génération de la voix de Kora
            await speakMessage(response.message)
                    
          } catch (error) {
            console.error("Erreur pendant le démarrage de Kora :", error)
            setKoraMessage("Une erreur est survenue. Veuillez réessayer.")
            setIsSpeaking(false)
          } finally {
            setIsConnecting(false)
          }
        };

        audioRef.current = audio;
      }

      audioRef.current.currentTime = 0;
      await audioRef.current.play();
    } catch (error) {
      console.error("Impossible de lire la sonnette :", error);
      setIsRinging(false);
    }
  };

  // Fonction pour gérer le consentement de l'utilisateur
  const handleConsent = async (accepted: boolean) => {
    if (!sessionId || isConnecting || isSpeaking) return;
  
    setIsConnecting(true);
  
    try {
      const response = await conversationService.answerConsent(
        sessionId,
        accepted
      );
  
      setConversationState(response.state);
      setKoraMessage(response.message);

      if (response.state === "declined") {
        await speakMessage(response.message, resetConversation)
      } else {
        await speakMessage(response.message);
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du consentement :", error);
      setKoraMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsConnecting(false);
    }
  };

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  
  // Fonction pour gérer l'enregistrement audio
  const processRecording = async (audioBlob: Blob) => {
    if (!sessionId) return;
  
    setIsConnecting(true);
  
    try {
      // 1. Transcription avec Whisper
      const transcription = await audioService.transcribe(audioBlob);
  
      if (!transcription.transcript.trim()) {
        setKoraMessage("Je n'ai pas réussi à comprendre votre message. Veuillez réessayer.");
        return;
      }
  
      console.log("Transcription :", transcription.transcript);
  
      // 2. Analyse avec Gemini
      const response = await conversationService.submitMessage(
        sessionId,
        transcription.transcript
      );
  
      setConversationState(response.state);
  
      // 3. Résumé préparé par Gemini
      const summary = response.summary.spoken_summary;
  
      setKoraMessage(summary);
  
      // 4. Kora prononce le résumé
      await speakMessage(summary);
  
    } catch (error) {
      console.error("Erreur lors du traitement du message :", error);
  
      setKoraMessage(
        "Une erreur est survenue lors du traitement de votre message. Veuillez réessayer."
      );
    } finally {
      setIsConnecting(false);
    }
  };

  // Fonction de démarrage de l'enregistrement audio
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
  
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
      ].find((type) => MediaRecorder.isTypeSupported(type));
  
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
  
      audioChunksRef.current = [];
  
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
  
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
  
        stream.getTracks().forEach((track) => track.stop());
  
        setIsRecording(false);
  
        if (audioBlob.size === 0) {
          setKoraMessage("Aucun audio n'a été enregistré. Veuillez réessayer.");
          return;
        }
  
        await processRecording(audioBlob);
      };
  
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);
        setKoraMessage("Une erreur est survenue pendant l'enregistrement.");
      };
  
      mediaRecorderRef.current = recorder;
  
      recorder.start(250);
      setIsRecording(true);
      setKoraMessage("Je vous écoute...");
    } catch (error) {
      console.error("Impossible d'accéder au microphone :", error);
      setKoraMessage(
        "Impossible d'accéder au microphone. Vérifiez les autorisations de votre navigateur."
      );
    }
  };

  // Fonction d'arrêt de l'enregistrement audio
  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
  
    if (recorder && recorder.state === "recording") {
      recorder.stop();
    }
  };

  // Fonction pour confirmer ou recommencer le message
  const handleConfirmation = async (confirmed: boolean) => {
    if (!sessionId || isConnecting || isSpeaking) return;

    setIsConnecting(true);

    try {
      const response = await conversationService.confirmMessage(
        sessionId,
        confirmed
      );

      setConversationState(response.state);
      setKoraMessage(response.message);

      if (response.state === "completed") {
        await speakMessage(response.message, resetConversation);
      } else {
        await speakMessage(response.message);
      }
    } catch (error) {
      console.error("Erreur lors de la confirmation :", error);
      setKoraMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsConnecting(false);
    }
  };

  // Fonction pour remettre les états de la conversation à leur valeur initiale
  const resetConversation = () => {
    setSessionId(null);
    setConversationState(null);
    setKoraMessage("");
    setIsRinging(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    setIsRecording(false);
    audioChunksRef.current = [];
    mediaRecorderRef.current = null;
  };

  // État visuel du visage, calculé à partir des états déjà existants.
  const faceMood = isSpeaking
    ? "speaking"
    : isRecording
      ? "listening"
      : isRinging || isConnecting
        ? "busy"
        : "idle";

  return (
    <div className="app-shell">
      <header className="app-header flex items-center gap-2">
        <img src="/logo.png" alt="Homegate" className="w-8 h-8 md:w-10 md:h-10" />
        <p className="app-logo text-base md:text-lg">
          HOME<span>GATE</span>
        </p>
      </header>

      <main className="app-main">
        <div className="doorbell-float kora-stage">
          <button
            type="button"
            className="doorbell-button"
            onClick={handleRing}
            disabled={isRinging || isConnecting || isSpeaking}
          >
            <KoraAvatar
              mood={faceMood}
              label={
                conversationState === null || ["idle", "completed", "declined"].includes(conversationState)
                  ? "Sonnez ici"
                  : null
              }
            />
          </button>
        </div>

        {/* {koraMessage && (
          <p className="mt-8 text-center text-lg font-medium text-orange-800">
            {koraMessage}
          </p>
        )} */}
        {isConnecting && !isSpeaking && (
          <p className="status-text">Kora se prépare...</p>
        )}

        {isSpeaking && (
          <p className="status-text">Kora vous parle...</p>
        )}

        {conversationState === "awaiting_consent" &&
          !isSpeaking &&
          !isConnecting && (
            <div className="action-row">
              <button
                type="button"
                onClick={() => handleConsent(true)}
                className="btn btn-primary"
              >
                <Icon icon="mdi:check" />
                Oui
              </button>

              <button
                type="button"
                onClick={() => handleConsent(false)}
                className="btn btn-secondary"
              >
                <Icon icon="mdi:close" />
                Non
              </button>
            </div>
          )}

        {conversationState === "awaiting_message" &&
          !isSpeaking &&
          !isConnecting && (
            <div className="action-row">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="btn btn-primary"
                >
                  <Icon icon="mdi:microphone" />
                  Parler
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="btn btn-danger"
                >
                  <Icon icon="mdi:stop" />
                  Arrêter
                </button>
              )}
            </div>
          )}

        {conversationState === "awaiting_confirmation" &&
          !isSpeaking &&
          !isConnecting && (
            <div className="action-row">
              <button
                type="button"
                onClick={() => handleConfirmation(true)}
                className="btn btn-primary"
              >
                <Icon icon="mdi:check" />
                Valider
              </button>

              <button
                type="button"
                onClick={() => handleConfirmation(false)}
                className="btn btn-secondary"
              >
                <Icon icon="mdi:refresh" />
                Recommencer
              </button>
            </div>
          )}
      </main>
    </div>
  );
}

export default App;
