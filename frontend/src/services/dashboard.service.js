import apiClient from "@/utils/axios/axiosInstance";

export const dashboardService = {
  getStats: () => apiClient.get("/v1/dashboard/stats"),
};
