import axiosInstance from "./axios";

const userApi = {
  getUserById: (id) => axiosInstance.get(`/users/${id}`),
  updateUser: (id, payload) => axiosInstance.put(`/users/${id}`, payload),
  uploadAvatar: (formData) =>
    axiosInstance.post("/users/upload-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export default userApi;