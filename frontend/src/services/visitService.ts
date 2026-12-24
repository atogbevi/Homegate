import api from "./api";
import type { Visit } from "../types/visit";

export const visitService = {
    getAll: async (): Promise<Visit[]> => {
        const response = await api.get<Visit[]>("/visits");
        return response.data;
    },
};