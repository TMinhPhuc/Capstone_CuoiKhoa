import { create } from "zustand";
import { message } from "antd";
import datPhongApi from "../api/datPhongApi";

const useDatPhongStore = create((set, get) => ({
  datPhongList: [],
  loading: false,
  actionLoading: false,

  getDatPhongList: async () => {
    set({ loading: true });
    try {
      const res = await datPhongApi.getAll();
      set({
        datPhongList: res?.data?.content || [],
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  getDatPhongById: async (id) => {
    try {
      const res = await datPhongApi.getById(id);
      return res?.data?.content || null;
    } catch {
      return null;
    }
  },

  createDatPhong: async (payload) => {
    set({ actionLoading: true });
    try {
      await datPhongApi.create(payload);
      message.success("Thêm đơn đặt phòng mới thành công.");
      await get().getDatPhongList();
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  updateDatPhong: async (id, payload) => {
    set({ actionLoading: true });
    try {
      await datPhongApi.update(id, payload);
      message.success("Cập nhật thông tin đặt phòng thành công.");
      await get().getDatPhongList();
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  deleteDatPhong: async (id) => {
    set({ actionLoading: true });
    try {
      await datPhongApi.remove(id);
      message.success("Xóa đơn đặt phòng thành công.");
      await get().getDatPhongList();
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },
}));

export default useDatPhongStore;