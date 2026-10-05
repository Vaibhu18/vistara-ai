import apiClient from "@/utils/axios/axiosInstance";

const BASE_URL = "/v1/conversations";

export const conversationService = {
  getConversations: (params) => apiClient.get(BASE_URL, { params }),
  getConversationById: (id) => apiClient.get(`${BASE_URL}/${id}`),
  regenerateSummary: (id) => apiClient.post(`${BASE_URL}/${id}/summarize`),
};
