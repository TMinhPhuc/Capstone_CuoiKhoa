import { httpsNoLoading, httpsAdmin } from "./config";

export const getAllBookings = async () => {
  try {
    const response = await httpsAdmin.get("/dat-phong");
    return response.data?.content || [];
  } catch {
    return [];
  }
};

export const getBookingsByUser = async (userId) => {
  try {
    const response = await httpsNoLoading.get(
      `/dat-phong/lay-theo-nguoi-dung/${userId}`
    );
    return response.data?.content || [];
  } catch {
    return [];
  }
};

export const createBooking = (bookingData) => {
  return httpsNoLoading.post("/dat-phong", bookingData);
};

export const deleteBooking = (bookingId) => {
  return httpsAdmin.delete(`/dat-phong/${bookingId}`);
};