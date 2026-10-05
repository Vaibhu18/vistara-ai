import apiClient from "@/utils/axios/axiosInstance";

export const authService = {
  login: (credentials) => apiClient.post("/v1/auth/login", credentials),
  logout: () => apiClient.post("/v1/auth/logout"),
  getMe: () => apiClient.get("/v1/auth/me"),
  updateProfile: (data) => apiClient.put("/v1/auth/me", data),
  changePassword: (data) => apiClient.put("/v1/auth/change-password", data),
};
