import axiosInstance from "./axios";

const bookingApi = {
  getBookingsByUser: (maNguoiDung) =>
    axiosInstance.get(`/dat-phong/lay-theo-nguoi-dung/${maNguoiDung}`),
};

export default bookingApi;