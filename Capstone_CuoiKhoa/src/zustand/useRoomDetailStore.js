import { create } from "zustand";
import { message } from "antd";
import phongThueApi from "../api/phongThueApi";
import datPhongApi from "../api/datPhongApi";
import binhLuanApi from "../api/binhLuanApi";

const useRoomDetailStore = create((set, get) => ({
  roomDetail: null,
  bookedList: [],
  commentList: [],
  isLoadingRoom: false,
  isLoadingComments: false,
  isBooking: false,
  isSubmittingComment: false,

  getRoomDetail: async (id) => {
    set({ isLoadingRoom: true });
    try {
      const res = await phongThueApi.getRoomDetail(id);
      const data = res?.data?.content || null;
      set({ roomDetail: data });
      return data;
    } catch (error) {
      message.error(
        error?.response?.data?.content || "Không thể tải thông tin chi tiết phòng."
      );
      set({ roomDetail: null });
      return null;
    } finally {
      set({ isLoadingRoom: false });
    }
  },

  getBookedListByRoom: async (maPhong) => {
    try {
      const res = await datPhongApi.getBookingList();
      const allBookings = res?.data?.content || [];
      const roomBookings = allBookings.filter(
        (item) => Number(item?.maPhong) === Number(maPhong)
      );
      set({ bookedList: roomBookings });
      return roomBookings;
    } catch (error) {
      message.error(
        error?.response?.data?.content || "Không thể kiểm tra lịch đặt phòng."
      );
      return [];
    }
  },

  createBooking: async (payload) => {
    set({ isBooking: true });
    try {
      await datPhongApi.createBooking(payload);
      message.success("Đặt phòng thành công!");
      await get().getBookedListByRoom(payload.maPhong);
      return true;
    } catch (error) {
      message.error(
        error?.response?.data?.content || "Đặt phòng thất bại. Vui lòng thử lại."
      );
      return false;
    } finally {
      set({ isBooking: false });
    }
  },

  getCommentsByRoom: async (maPhong) => {
    set({ isLoadingComments: true });
    try {
      const res = await binhLuanApi.getCommentsByRoom(maPhong);
      const comments = res?.data?.content || [];
      set({ commentList: comments });
      return comments;
    } catch (error) {
      message.error(
        error?.response?.data?.content || "Không thể tải danh sách bình luận."
      );
      set({ commentList: [] });
      return [];
    } finally {
      set({ isLoadingComments: false });
    }
  },

  createComment: async (payload) => {
    set({ isSubmittingComment: true });
    try {
      await binhLuanApi.createComment(payload);
      message.success("Gửi bình luận thành công!");
      await get().getCommentsByRoom(payload.maPhong);
      return true;
    } catch (error) {
      message.error(
        error?.response?.data?.content || "Gửi bình luận thất bại. Vui lòng thử lại."
      );
      return false;
    } finally {
      set({ isSubmittingComment: false });
    }
  },

  resetRoomDetail: () => {
    set({
      roomDetail: null,
      bookedList: [],
      commentList: [],
      isLoadingRoom: false,
      isLoadingComments: false,
      isBooking: false,
      isSubmittingComment: false,
    });
  },
}));

export default useRoomDetailStore;