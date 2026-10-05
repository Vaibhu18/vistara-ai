import apiClient from "@/utils/axios/axiosInstance";

export const userService = {
  getEmployees: (params) => apiClient.get("/v1/users", { params }),
  getAssignable: () => apiClient.get("/v1/users/assignable"),
  createEmployee: (data) => apiClient.post("/v1/users", data),
  toggleEmployeeStatus: (id) => apiClient.patch(`/v1/users/${id}/status`),
  updateEmployee: (id, data) => apiClient.put(`/v1/users/${id}`, data),
};
