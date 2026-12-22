import axiosInstance from "./axios";

const phongThueApi = {
  getAllRooms: () => {
    return axiosInstance.get("/phong-thue");
  },

  getRoomsPagination: (pageIndex = 1, pageSize = 10, keyword = "") => {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
    });
    if (keyword?.trim()) {
      params.append("keyword", keyword.trim());
    }
    return axiosInstance.get(`/phong-thue/phan-trang-tim-kiem?${params.toString()}`);
  },

  getRoomsByLocation: (maViTri) => {
    return axiosInstance.get(`/phong-thue/lay-phong-theo-vi-tri?maViTri=${maViTri}`);
  },

  getRoomDetail: (id) => {
    return axiosInstance.get(`/phong-thue/${id}`);
  },

  createRoom: (data) => {
    return axiosInstance.post("/phong-thue", data);
  },

  updateRoom: (id, data) => {
    return axiosInstance.put(`/phong-thue/${id}`, data);
  },

  deleteRoom: (id) => {
    return axiosInstance.delete(`/phong-thue/${id}`);
  },

  uploadRoomImage: (maPhong, formData) => {
    return axiosInstance.post(`/phong-thue/upload-hinh-phong?maPhong=${maPhong}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export default phongThueApi;