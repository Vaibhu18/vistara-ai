import apiClient from "@/utils/axios/axiosInstance";

const BASE_URL = "/v1/properties";

export const propertyService = {
  getProperties: (params) => apiClient.get(BASE_URL, { params }),
  getPropertyById: (id) => apiClient.get(`${BASE_URL}/${id}`),
  createProperty: (data) => apiClient.post(BASE_URL, data),
  updateProperty: (id, data) => apiClient.put(`${BASE_URL}/${id}`, data),
  deleteProperty: (id) => apiClient.delete(`${BASE_URL}/${id}`),

  getConfigurations: (propertyId) =>
    apiClient.get(`${BASE_URL}/${propertyId}/configurations`),
  createConfiguration: (propertyId, data) =>
    apiClient.post(`${BASE_URL}/${propertyId}/configurations`, data),
  updateConfiguration: (propertyId, configId, data) =>
    apiClient.put(`${BASE_URL}/${propertyId}/configurations/${configId}`, data),
  deleteConfiguration: (propertyId, configId) =>
    apiClient.delete(`${BASE_URL}/${propertyId}/configurations/${configId}`),
};
