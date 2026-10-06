import apiClient from "@/utils/axios/axiosInstance";

const BASE_URL = "/v1/property-requests";

export const propertyRequestService = {
  submitRequest: (data) => apiClient.post(BASE_URL, data),
  getRequests: (params) => apiClient.get(BASE_URL, { params }),
  getRequestById: (id) => apiClient.get(`${BASE_URL}/${id}`),
  approveRequest: (id, data) => apiClient.post(`${BASE_URL}/${id}/approve`, data),
  rejectRequest: (id, data) => apiClient.post(`${BASE_URL}/${id}/reject`, data),
};
