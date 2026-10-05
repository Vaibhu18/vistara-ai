import apiClient from "@/utils/axios/axiosInstance";

export const aiService = {
  getStatus: () => apiClient.get("/v1/ai/status"),
  createCall: (data) => apiClient.post("/v1/ai/calls", data),
};
