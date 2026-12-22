import { create } from "zustand";
import authApi from "../api/authApi";

const useAuthStore = create((set, get) => ({
  userInfo: null,
  isLoading: false,

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login(credentials);
      const content = response?.data?.content;
      const accessToken = content?.token || content?.accessToken;
      const user = content?.user || content;

      if (!accessToken) {
        throw new Error("Không nhận được mã xác thực từ hệ thống.");
      }

      localStorage.setItem("accessToken", accessToken);
      set({ userInfo: user });

      return {
        success: true,
        data: content,
        message: response?.data?.message || "Đăng nhập thành công!",
      };
    } catch (error) {
      const apiContent = error?.response?.data?.content;
      const errorMessage =
        (typeof apiContent === "string" && apiContent) ||
        error?.response?.data?.message ||
        error?.message ||
        "Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản hoặc mật khẩu.";

      return {
        success: false,
        message: errorMessage,
      };
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    const currentUser = get().userInfo;
    if (currentUser) {
      set({ userInfo: null });
    }
    localStorage.clear();
    window.location.href = "/login";
  },
}));

export default useAuthStore;