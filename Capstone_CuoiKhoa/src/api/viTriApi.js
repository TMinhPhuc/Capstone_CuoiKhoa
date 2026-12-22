import axiosInstance from "./axios";

const viTriApi = {
  getAll: () => {
    return axiosInstance.get("/vi-tri");
  },

  getPhanTrangTimKiem: (pageIndex = 1, pageSize = 10, keyword = "") => {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });
    if (keyword?.trim()) {
      params.append("keyword", keyword.trim());
    }
    return axiosInstance.get(`/vi-tri/phan-trang-tim-kiem?${params.toString()}`);
  },

  getById: (id) => {
    return axiosInstance.get(`/vi-tri/${id}`);
  },

  create: (data) => {
    return axiosInstance.post("/vi-tri", data);
  },

  update: (id, data) => {
    return axiosInstance.put(`/vi-tri/${id}`, data);
  },

  remove: (id) => {
    return axiosInstance.delete(`/vi-tri/${id}`);
  },

  uploadHinhViTri: (maViTri, formData) => {
    return axiosInstance.post(`/vi-tri/upload-hinh-vitri?maViTri=${maViTri}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export default viTriApi;