import apiClient from "@/utils/axios/axiosInstance";

const BASE_URL = "/v1/leads";

export const leadService = {
  submitInquiry: (data) => apiClient.post(BASE_URL, data),
  getLeads: (params) => apiClient.get(BASE_URL, { params }),
  getLeadById: (id) => apiClient.get(`${BASE_URL}/${id}`),
  updateLead: (id, data) => apiClient.put(`${BASE_URL}/${id}`, data),
  deleteLead: (id) => apiClient.delete(`${BASE_URL}/${id}`),
};
