import { create } from "zustand";
import { message } from "antd";
import viTriApi from "../api/viTriApi";

const useViTriStore = create((set, get) => ({
  viTriList: [],
  allViTri: [],
  totalRow: 0,
  pageIndex: 1,
  pageSize: 10,
  keywords: "",
  loading: false,
  actionLoading: false,

  getAllViTri: async () => {
    try {
      const res = await viTriApi.getAll();
      set({
        allViTri: res?.data?.content || [],
      });
    } catch {
      set({ allViTri: [] });
    }
  },

  getViTriList: async (
    pageIndex = get().pageIndex,
    pageSize = get().pageSize,
    keywords = get().keywords
  ) => {
    set({ loading: true, pageIndex, pageSize, keywords });
    try {
      const res = await viTriApi.getPhanTrangTimKiem(pageIndex, pageSize, keywords);
      const content = res?.data?.content;
      const items = content?.items || content?.data || [];
      const totalRow = content?.totalRow ?? items.length;
      set({
        viTriList: items,
        totalRow,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  getViTriById: async (id) => {
    try {
      const res = await viTriApi.getById(id);
      return res?.data?.content || null;
    } catch {
      return null;
    }
  },

  createViTri: async (payload) => {
    set({ actionLoading: true });
    try {
      await viTriApi.create(payload);
      message.success("Thêm vị trí mới thành công.");
      await Promise.all([
        get().getViTriList(1, get().pageSize, get().keywords),
        get().getAllViTri(),
      ]);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  updateViTri: async (id, payload) => {
    set({ actionLoading: true });
    try {
      await viTriApi.update(id, payload);
      message.success("Cập nhật thông tin vị trí thành công.");
      await Promise.all([get().getViTriList(), get().getAllViTri()]);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  deleteViTri: async (id) => {
    set({ actionLoading: true });
    try {
      await viTriApi.remove(id);
      message.success("Xóa vị trí thành công.");
      const { viTriList, pageIndex, pageSize, keywords } = get();
      const nextPage = viTriList.length === 1 && pageIndex > 1 ? pageIndex - 1 : pageIndex;
      await Promise.all([
        get().getViTriList(nextPage, pageSize, keywords),
        get().getAllViTri(),
      ]);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },

  uploadHinhViTri: async (maViTri, formData) => {
    set({ actionLoading: true });
    try {
      await viTriApi.uploadHinhViTri(maViTri, formData);
      message.success("Cập nhật hình ảnh vị trí thành công.");
      await Promise.all([get().getViTriList(), get().getAllViTri()]);
      set({ actionLoading: false });
      return true;
    } catch {
      set({ actionLoading: false });
      return false;
    }
  },
}));

export default useViTriStore;