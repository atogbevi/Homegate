import { useRef, useState } from "react";
import { conversationService } from "./services/conversationService";
import { audioService } from "./services/audioService";

const innerRingA = "M 203.7,100.0 L 207.2,105.6 L 209.8,111.5 L 211.1,117.6 L 210.9,123.6 L 208.9,129.2 L 205.3,134.2 L 200.3,138.5 L 194.4,142.0 L 188.1,144.9 L 182.1,147.4 L 176.6,149.7 L 172.0,152.3 L 168.5,155.5 L 165.9,159.3 L 164.0,164.0 L 162.4,169.3 L 160.7,174.9 L 158.6,180.6 L 155.7,185.8 L 152.1,190.3 L 147.8,193.8 L 142.8,196.1 L 137.4,197.4 L 131.8,197.9 L 126.2,198.0 L 120.8,197.9 L 115.5,198.0 L 110.4,198.6 L 105.2,199.6 L 100.0,201.0 L 94.6,202.4 L 89.1,203.5 L 83.5,204.0 L 78.0,203.4 L 72.8,201.7 L 67.9,198.8 L 63.6,194.9 L 59.8,190.2 L 56.6,185.2 L 53.6,180.4 L 50.6,176.1 L 47.4,172.5 L 43.6,169.6 L 39.2,167.6 L 34.0,166.0 L 28.3,164.6 L 22.3,163.0 L 16.3,160.8 L 10.8,158.0 L 6.1,154.2 L 2.5,149.7 L 0.1,144.5 L -1.1,138.8 L -1.3,132.9 L -0.8,127.0 L 0.1,121.2 L 1.0,115.7 L 1.7,110.3 L 2.2,105.1 L 2.5,100.0 L 2.6,94.9 L 2.9,89.8 L 3.5,84.7 L 4.7,79.7 L 6.4,74.9 L 8.7,70.3 L 11.5,66.0 L 14.4,61.9 L 17.2,57.8 L 19.6,53.6 L 21.6,49.1 L 22.9,44.0 L 23.8,38.3 L 24.6,32.1 L 25.5,25.5 L 27.0,18.9 L 29.3,12.8 L 32.8,7.5 L 37.4,3.6 L 43.0,1.3 L 49.5,0.9 L 56.4,2.1 L 63.4,4.6 L 70.1,8.0 L 76.3,11.5 L 81.8,14.6 L 86.8,16.6 L 91.3,17.2 L 95.6,16.2 L 100.0,13.8 L 104.7,10.2 L 109.9,6.1 L 115.5,2.0 L 121.6,-1.5 L 127.8,-3.8 L 134.0,-4.7 L 139.9,-4.0 L 145.4,-1.9 L 150.2,1.5 L 154.4,5.8 L 158.0,10.6 L 161.3,15.6 L 164.3,20.5 L 167.3,25.3 L 170.2,29.8 L 173.2,34.1 L 176.0,38.4 L 178.7,42.8 L 181.0,47.4 L 182.9,52.1 L 184.3,57.0 L 185.4,62.0 L 186.3,66.9 L 187.3,71.6 L 188.6,76.3 L 190.5,80.8 L 193.1,85.3 L 196.3,89.9 L 200.0,94.8 L 203.7,100.0 Z";
const innerRingB = "M 207.7,100.0 L 201.0,105.3 L 194.2,109.9 L 188.4,114.0 L 184.3,117.9 L 182.1,122.0 L 181.9,126.6 L 183.0,131.8 L 184.7,137.7 L 186.4,144.0 L 187.4,150.4 L 187.1,156.6 L 185.6,162.2 L 182.7,167.0 L 179.0,171.1 L 174.6,174.6 L 170.0,177.8 L 165.4,180.8 L 160.9,183.8 L 156.3,186.7 L 151.7,189.5 L 146.8,191.9 L 141.7,193.5 L 136.2,194.3 L 130.5,194.0 L 124.9,192.9 L 119.4,191.4 L 114.3,190.0 L 109.4,189.2 L 104.7,189.5 L 100.0,191.2 L 95.1,194.1 L 89.7,197.8 L 83.9,201.7 L 77.7,205.0 L 71.3,206.9 L 65.2,207.0 L 59.7,205.0 L 55.0,201.0 L 51.4,195.4 L 48.7,188.9 L 46.6,182.3 L 44.6,176.2 L 42.4,171.1 L 39.5,167.2 L 35.6,164.4 L 30.9,162.2 L 25.6,160.3 L 20.2,158.0 L 15.1,155.1 L 11.0,151.4 L 8.0,146.9 L 6.2,141.8 L 5.4,136.3 L 5.1,130.8 L 4.8,125.5 L 4.1,120.4 L 2.6,115.4 L 0.3,110.5 L -2.4,105.4 L -5.1,100.0 L -7.0,94.4 L -7.6,88.7 L -6.5,83.1 L -3.5,78.0 L 1.2,73.5 L 6.9,69.7 L 12.8,66.5 L 18.3,63.6 L 22.6,60.5 L 25.2,56.8 L 26.3,52.2 L 26.1,46.3 L 25.2,39.4 L 24.4,31.9 L 24.3,24.3 L 25.5,17.3 L 28.4,11.5 L 32.8,7.6 L 38.6,5.5 L 45.3,5.2 L 52.3,6.3 L 59.1,8.2 L 65.5,10.1 L 71.2,11.5 L 76.4,11.9 L 81.2,11.4 L 85.7,10.0 L 90.3,8.0 L 95.1,5.9 L 100.0,4.0 L 105.1,2.6 L 110.3,1.8 L 115.6,1.5 L 120.9,1.4 L 126.4,1.5 L 132.0,1.6 L 137.7,1.7 L 143.6,2.0 L 149.5,2.9 L 155.1,4.6 L 160.0,7.6 L 163.9,12.1 L 166.5,17.8 L 167.9,24.6 L 168.1,31.9 L 167.7,39.1 L 167.2,45.6 L 167.6,50.9 L 169.4,55.0 L 173.1,57.8 L 178.8,59.8 L 186.2,61.6 L 194.6,63.7 L 203.0,66.5 L 210.2,70.5 L 215.3,75.5 L 217.6,81.4 L 216.9,87.7 L 213.4,94.1 L 207.7,100.0 Z";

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

  return (
    <main className="flex flex-col min-h-screen items-center justify-center overflow-hidden bg-[#FFF7ED]">
      <div className="doorbell-float w-[min(52vw,20rem,62vh)]">
        <button
          type="button"
          className="doorbell-button block w-full cursor-pointer border-0 bg-transparent p-0 transition-transform active:scale-95"
          onClick={handleRing}
          disabled={isRinging || isConnecting || isSpeaking}
          >
          <svg
            viewBox="-18 -12 246 228"
            className="block h-auto w-full overflow-visible">

            <path className="doorbell-blob" d={innerRingA}>
              <animate
                attributeName="d"
                dur="14s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
                values={`${innerRingA};${innerRingB};${innerRingA}`}
              />
            </path>
            {(conversationState === null ||
              conversationState === "idle" ||
              conversationState === "completed" ||
              conversationState === "declined") && (
              <text
                x="100"
                y="104"
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none fill-white text-2xl font-bold md:text-3xl">
                Sonnez ici
            </text>
            )}
          </svg>
        </button>
      </div>

      {koraMessage && (
        <p className="mt-8 text-center text-lg font-medium text-orange-800">
          {koraMessage}
        </p>
      )}
      {isConnecting && !isSpeaking && (
        <p className="mt-8 text-center text-sm text-orange-700">
          Kora se prépare...
        </p>
      )}

      {isSpeaking && (
        <p className="mt-8 text-center text-sm text-orange-700">
          Kora vous parle...
        </p>
      )}
      {conversationState === "awaiting_consent" &&
        !isSpeaking &&
        !isConnecting && (
          <div className="mt-8 flex gap-4">
            <button
              type="button"
              onClick={() => handleConsent(true)}
              className="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
            >
              Oui
            </button>

            <button
              type="button"
              onClick={() => handleConsent(false)}
              className="rounded-full border border-orange-500 px-8 py-3 font-semibold text-orange-700 transition-colors hover:bg-orange-100"
            >
              Non
            </button>
          </div>
      )}
      {conversationState === "awaiting_message" &&
        !isSpeaking &&
        !isConnecting && (
          <div className="mt-8 flex flex-col items-center gap-4">

            {!isRecording ? 
              (
                <button
                  type="button"
                  onClick={startRecording}
                  className="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white transition-colors hover:bg-orange-600">
                  
                  Commencer à parler
                </button>
              ) : 
              (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="rounded-full bg-red-500 px-8 py-3 font-semibold text-white transition-colors hover:bg-red-600"
                  >
                  Arrêter l'enregistrement
                </button>
              )
            } 

          </div>
      )}

    {conversationState === "awaiting_confirmation" &&
      !isSpeaking &&
      !isConnecting && (
        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => handleConfirmation(true)}
            className="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Valider
          </button>

          <button
            type="button"
            onClick={() => handleConfirmation(false)}
            className="rounded-full border border-orange-500 px-8 py-3 font-semibold text-orange-700 transition-colors hover:bg-orange-100"
          >
            Recommencer
          </button>
        </div>
    )}
      
    </main>
  );
}

export default App;
