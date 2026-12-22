import { create } from "zustand";
import { message } from "antd";
import phongThueApi from "../api/phongThueApi";

const usePhongStore = create((set, get) => ({
  phongList: [],
  totalRow: 0,
  pageIndex: 1,
  pageSize: 10,
  keywords: "",
  selectedViTri: null,
  loading: false,
  actionLoading: false,

  getPhongList: async (
    pageIndex = get().pageIndex,
    pageSize = get().pageSize,
    keywords = get().keywords
  ) => {
    set({ loading: true, pageIndex, pageSize, keywords, selectedViTri: null });
    try {
      const res = await phongThueApi.getRoomsPagination(pageIndex, pageSize, keywords);
      const content = res?.data?.content;
      const items = content?.items || content?.data || [];
      const totalRow = content?.totalRow ?? items.length;
      set({
        phongList: items,
        totalRow,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  getPhongByViTri: async (maViTri) => {
    set({ loading: true, selectedViTri: maViTri, keywords: "" });
    try {
      const res = await phongThueApi.getRoomsByLocation(maViTri);
      const items = res?.data?.content || [];
      set({
        phongList: items,
        totalRow: items.length,
        pageIndex: 1,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  getPhongById: async (id) => {
    try {
      const res = await phongThueApi.getRoomDetail(id);
      return res?.data?.content || null;
    } catch {
      return null;
    }
  },

  refreshCurrentList: async (targetPage) => {
    const { selectedViTri, pageIndex, pageSize, keywords } = get();
    if (selectedViTri) {
      await get().getPhongByViTri(selectedViTri);
    } else {
      await get().getPhongList(targetPage ?? pageIndex, pageSize, keywords);
    }
  },

  createPhong: async (payload) => {
    set({ actionLoading: true });
    try {
      await phongThueApi.createRoom(payload);
      message.success("Thêm phòng mới thành công.");
      await get().refreshCurrentList(1);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  updatePhong: async (id, payload) => {
    set({ actionLoading: true });
    try {
      await phongThueApi.updateRoom(id, payload);
      message.success("Cập nhật thông tin phòng thành công.");
      await get().refreshCurrentList();
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  deletePhong: async (id) => {
    set({ actionLoading: true });
    try {
      await phongThueApi.deleteRoom(id);
      message.success("Xóa phòng thành công.");
      const { phongList, pageIndex } = get();
      const nextPage = phongList.length === 1 && pageIndex > 1 ? pageIndex - 1 : pageIndex;
      await get().refreshCurrentList(nextPage);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  uploadHinhPhong: async (maPhong, formData) => {
    set({ actionLoading: true });
    try {
      await phongThueApi.uploadRoomImage(maPhong, formData);
      message.success("Cập nhật hình ảnh phòng thành công.");
      await get().refreshCurrentList();
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },
}));

export default usePhongStore;