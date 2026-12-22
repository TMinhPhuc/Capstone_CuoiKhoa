import axiosInstance from "./axios";

const datPhongApi = {
  getAll: () => axiosInstance.get("/dat-phong"),

  getById: (id) => axiosInstance.get(`/dat-phong/${id}`),

  create: (data) => axiosInstance.post("/dat-phong", data),

  update: (id, data) => axiosInstance.put(`/dat-phong/${id}`, data),

  remove: (id) => axiosInstance.delete(`/dat-phong/${id}`),

  getBookingList: () => {
    return axiosInstance.get("/dat-phong");
  },

  createBooking: (payload) => {
    return axiosInstance.post("/dat-phong", payload);
  },
};

export default datPhongApi;