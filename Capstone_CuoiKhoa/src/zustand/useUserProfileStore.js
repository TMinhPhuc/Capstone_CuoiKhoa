import { create } from "zustand";
import userApi from "../api/userApi";
import bookingApi from "../api/bookingApi";
import roomApi from "../api/roomApi";

const useUserProfileStore = create((set, get) => ({
  userInfo: null,
  bookedRooms: [],
  isLoadingProfile: false,
  isLoadingBookings: false,
  isUpdating: false,

  getUserProfile: async (userId) => {
    set({ isLoadingProfile: true });
    try {
      const res = await userApi.getUserById(userId);
      const data = res?.data?.content || null;
      set({ userInfo: data });
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.content ||
          error?.response?.data?.message ||
          "Không thể tải thông tin người dùng.",
      };
    } finally {
      set({ isLoadingProfile: false });
    }
  },

  updateUserProfile: async (userId, payload) => {
    set({ isUpdating: true });
    try {
      await userApi.updateUser(userId, payload);
      await get().getUserProfile(userId);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.content ||
          error?.response?.data?.message ||
          "Cập nhật thông tin thất bại.",
      };
    } finally {
      set({ isUpdating: false });
    }
  },

  uploadUserAvatar: async (userId, formData) => {
    set({ isUpdating: true });
    try {
      await userApi.uploadAvatar(formData);
      await get().getUserProfile(userId);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.content ||
          error?.response?.data?.message ||
          "Tải ảnh đại diện thất bại.",
      };
    } finally {
      set({ isUpdating: false });
    }
  },

  getBookedRooms: async (userId) => {
    set({ isLoadingBookings: true });
    try {
      const res = await bookingApi.getBookingsByUser(userId);
      const bookings = Array.isArray(res?.data?.content)
        ? res.data.content
        : [];

      const uniqueRoomIds = [
        ...new Set(bookings.map((item) => item?.maPhong).filter(Boolean)),
      ];

      const roomResults = await Promise.allSettled(
        uniqueRoomIds.map((roomId) => roomApi.getRoomById(roomId))
      );

      const roomMap = {};
      uniqueRoomIds.forEach((roomId, index) => {
        const result = roomResults[index];
        if (result.status === "fulfilled") {
          roomMap[roomId] = result.value?.data?.content || null;
        }
      });

      const mergedList = bookings.map((booking) => ({
        ...booking,
        roomDetail: roomMap[booking.maPhong] || null,
      }));

      set({ bookedRooms: mergedList });
      return { success: true, data: mergedList };
    } catch (error) {
      set({ bookedRooms: [] });
      return {
        success: false,
        message:
          error?.response?.data?.content ||
          error?.response?.data?.message ||
          "Không thể tải danh sách phòng đã thuê.",
      };
    } finally {
      set({ isLoadingBookings: false });
    }
  },

  resetProfileState: () =>
    set({
      userInfo: null,
      bookedRooms: [],
      isLoadingProfile: false,
      isLoadingBookings: false,
      isUpdating: false,
    }),
}));

export default useUserProfileStore;