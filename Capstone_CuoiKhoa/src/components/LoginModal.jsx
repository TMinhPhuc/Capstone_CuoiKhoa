import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { userServ } from "../services/api";
import { userAdminLocalStorage, userLocalStorage } from "../services/localService";

export default function LoginModal({
  isOpen,
  onClose,
  onSwitchToRegister,
  onLoginSuccess,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  if (!isOpen) {
    return null;
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setLoginForm({ ...loginForm, [name]: value });
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await userServ.login(loginForm);
      const content = response.data?.content;
      const userInfo = content?.user || content;
      const token = content?.token || "";

      if (userInfo) {
        const payloadToSave = { ...userInfo, token };
        userLocalStorage.set(payloadToSave);
        if (userInfo.role === "ADMIN") {
          userAdminLocalStorage.set(payloadToSave);
        }
      }
      if (token) {
        localStorage.setItem("accessToken", token);
      }

      alert("Đăng nhập thành công");
      onLoginSuccess?.();
      onClose();
    } catch {
      alert("Đăng nhập thất bại, kiểm tra lại email, mật khẩu hoặc token");
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-6 text-slate-400 hover:text-slate-700 text-lg"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">Đăng nhập</h2>

        <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">Email</label>
            <input
              name="email"
              type="email"
              placeholder="Điền email vào đây..."
              value={loginForm.email}
              onChange={handleFieldChange}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">Password</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Điền mật khẩu...."
                value={loginForm.password}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-2 rounded-lg bg-rose-400 hover:bg-rose-500 text-white font-semibold transition"
          >
            Đăng nhập
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-5">
          Chưa có tài khoản?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-rose-500 font-semibold hover:underline"
          >
            Đăng ký ngay
          </button>
        </p>
      </div>
    </div>
  );
}