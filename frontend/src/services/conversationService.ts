import api from "./api"

export const audioService = {
    transcribe: async (audio: Blob) => {
        const formData = new FormData()
        formData.append('file', audio, 'recording.wav')

        const response = await api.post('speech/transcribe', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })

        return response.data
    },

    synthesize: async (text: string) => {
        const response = await api.post('speech/synthesize', { text },
            {
                responseType: 'blob'
            }
        )

        return response.data
    }
}