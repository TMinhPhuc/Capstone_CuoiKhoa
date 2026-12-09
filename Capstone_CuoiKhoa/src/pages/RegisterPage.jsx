import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { registerUser } from "../services/authService";
import HeaderBar from "../components/HeaderBar";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    birthday: "",
    gender: "",
  });

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...formData,
      gender: formData.gender === "true",
      role: "USER",
    };

    try {
      await registerUser(payload);
      alert("Đăng ký tài khoản thành công");
      navigate("/");
    } catch {
      alert("Đăng ký thất bại, kiểm tra lại thông tin hoặc token");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <HeaderBar />

      <div className="max-w-lg mx-auto my-10 bg-white rounded-2xl shadow-md border border-slate-200 p-8 relative">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="absolute top-5 right-6 text-slate-400 hover:text-slate-700 text-lg"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>

        <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">Đăng ký tài khoản</h2>

        <form onSubmit={handleRegisterSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">Name</label>
            <input
              name="name"
              placeholder="Điền tên vào đây..."
              value={formData.name}
              onChange={handleFieldChange}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-800 mb-1">Email</label>
            <input
              name="email"
              type="email"
              placeholder="Điền email vào đây..."
              value={formData.email}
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
                value={formData.password}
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

          <div>
            <label className="block font-semibold text-slate-800 mb-1">Phone number</label>
            <input
              name="phone"
              placeholder="Điền số điện thoại...."
              value={formData.phone}
              onChange={handleFieldChange}
              required
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">Birthday</label>
              <input
                name="birthday"
                type="date"
                value={formData.birthday}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 outline-none focus:border-rose-400 bg-white"
              >
                <option value="">Chọn giới tính</option>
                <option value="true">Nam</option>
                <option value="false">Nữ</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-2 rounded-lg bg-rose-400 hover:bg-rose-500 text-white font-semibold transition"
          >
            Đăng ký
          </button>
        </form>
      </div>
    </div>
  );
}