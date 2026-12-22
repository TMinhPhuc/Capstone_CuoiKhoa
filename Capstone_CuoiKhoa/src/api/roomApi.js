import axiosInstance from "./axios";

const roomApi = {
  getRoomById: (id) => axiosInstance.get(`/phong-thue/${id}`),
};

export default roomApi;