import axiosInstance from "./axios";

const binhLuanApi = {
  getCommentsByRoom: (maPhong) => {
    return axiosInstance.get(`/binh-luan/lay-binh-luan-theo-phong/${maPhong}`);
  },

  createComment: (payload) => {
    return axiosInstance.post("/binh-luan", payload);
  },
};

export default binhLuanApi;