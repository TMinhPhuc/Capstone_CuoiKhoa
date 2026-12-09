import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { userServ } from "../services/api";

export default function RegisterModal({
  isOpen,
  onClose,
  onSwitchToLogin,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    birthday: "",
    gender: true,
    role: "USER",
  });

  if (!isOpen) {
    return null;
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm({
      ...registerForm,
      [name]: name === "gender" ? value === "true" : value,
    });
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        id: 0,
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
        phone: registerForm.phone.trim(),
        birthday: registerForm.birthday,
        gender: registerForm.gender,
        role: registerForm.role,
      };
      await userServ.signup(payload);
      alert("Đăng ký thành công! Vui lòng đăng nhập.");
      onClose();
      onSwitchToLogin?.();
    } catch (error) {
      const serverMsg =
        error?.response?.data?.content ||
        error?.response?.data?.message ||
        "Đăng ký thất bại, kiểm tra lại thông tin hoặc email đã tồn tại";
      alert(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-7 relative max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-6 text-slate-400 hover:text-slate-700 text-lg"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-5">
          Đăng ký tài khoản
        </h2>

        <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Họ và tên
            </label>
            <input
              name="name"
              type="text"
              placeholder="Nhập họ tên..."
              value={registerForm.name}
              onChange={handleFieldChange}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="Nhập email..."
              value={registerForm.email}
              onChange={handleFieldChange}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu..."
                value={registerForm.password}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Số điện thoại
              </label>
              <input
                name="phone"
                type="tel"
                placeholder="090..."
                value={registerForm.phone}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Ngày sinh
              </label>
              <input
                name="birthday"
                type="date"
                value={registerForm.birthday}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Giới tính
              </label>
              <select
                name="gender"
                value={String(registerForm.gender)}
                onChange={handleFieldChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none bg-white focus:border-rose-400"
              >
                <option value="true">Nam</option>
                <option value="false">Nữ</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Loại tài khoản
              </label>
              <select
                name="role"
                value={registerForm.role}
                onChange={handleFieldChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none bg-white focus:border-rose-400"
              >
                <option value="USER">Người dùng (USER)</option>
                <option value="ADMIN">Quản trị (ADMIN)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 mt-2 rounded-lg bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white font-semibold transition"
          >
            {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
          </button>
        </form>

        {onSwitchToLogin && (
          <p className="text-center text-xs text-slate-500 mt-4">
            Đã có tài khoản?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-rose-500 font-semibold hover:underline"
            >
              Đăng nhập ngay
            </button>
          </p>
        )}
      </div>
    </div>
  );
}