import api from "./api";

export interface TranscriptionResponse {
  transcript: string;
  language: string;
  duration: number;
}

export const audioService = {
  transcribe: async (audio: Blob): Promise<TranscriptionResponse> => {
    const formData = new FormData();

    const extension = audio.type.includes("webm")
      ? "webm"
      : audio.type.includes("ogg")
        ? "ogg"
        : audio.type.includes("mp4")
          ? "mp4"
          : "webm";

    formData.append("file", audio, `recording.${extension}`);

    const response = await api.post<TranscriptionResponse>(
      "/speech/transcribe",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  },

  synthesize: async (text: string): Promise<Blob> => {
    const response = await api.post(
      "/speech/synthesize",
      { text },
      { responseType: "blob" }
    );

    return response.data;
  },
};