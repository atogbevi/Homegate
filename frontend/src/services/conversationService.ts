import api from "./api"

export interface ConversationResponse {
    session_id: string
    state: string
    message: string
}

export interface ConsentResponse {
    state: string
    message: string
}

export interface MessageSummary {
    visitor_name: string | null
    target_resident: string | null
    visit_reason: string | null
    message: string | null
    spoken_summary: string
}

export interface MessageResponse {
    state: string
    message: string
    transcript: string
    summary: MessageSummary
}

export interface ConfirmationResponse {
    state: string
    message: string
    visit_id: number
}

export const conversationService = {
    start: async (): Promise<ConversationResponse> => {
        const response = await api.post<ConversationResponse>('/conversation/start')
        return response.data
    },

    answerConsent: async (
        sessionId: string,
        accepted: boolean
    ): Promise<ConsentResponse> => {
        const response = await api.post<ConsentResponse>(
            '/conversation/consent',
            {
                session_id: sessionId,
                accepted
            }
        )
        return response.data
    },

    submitMessage: async (
        sessionId: string,
        transcript: string
    ): Promise<MessageResponse> => {
        const response = await api.post<MessageResponse>(
            '/conversation/message',
            {
                session_id: sessionId,
                transcript
            }
        )
        return response.data
    },

    confirmMessage: async (
        sessionId: string,
        confirmed: boolean
    ): Promise<ConfirmationResponse> => {
        const response = await api.post<ConfirmationResponse>(
        '/conversation/confirm',
        {
            session_id: sessionId,
            confirmed,
        }
        )
        return response.data
    },
}

