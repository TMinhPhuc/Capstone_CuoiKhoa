import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCalendarCheck,
  faCamera,
  faCheck,
  faPenToSquare,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { userServ } from "../services/api";
import { getBookingsByUser } from "../services/bookingService";
import { userLocalStorage } from "../services/localService";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => userLocalStorage.get());
  const [bookingList, setBookingList] = useState([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    birthday: "",
    gender: true,
  });

  useEffect(() => {
    if (!currentUser) {
      navigate("/");
      return;
    }
    loadUserProfile();
    loadUserBookings();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await userServ.getUserByID(currentUser.id);
      const latestUser = response.data?.content;
      if (latestUser) {
        const mergedUser = { ...currentUser, ...latestUser };
        setCurrentUser(mergedUser);
        userLocalStorage.set(mergedUser);
      }
    } catch {
      return;
    }
  };

  const loadUserBookings = async () => {
    const data = await getBookingsByUser(currentUser.id);
    setBookingList(data);
  };

  const openEditModal = () => {
    setEditForm({
      name: currentUser.name || "",
      email: currentUser.email || "",
      phone: currentUser.phone || "",
      birthday: currentUser.birthday?.slice(0, 10) || "",
      gender: Boolean(currentUser.gender),
    });
    setIsEditOpen(true);
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setEditForm({
      ...editForm,
      [name]: name === "gender" ? value === "true" : value,
    });
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        id: currentUser.id,
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        birthday: editForm.birthday,
        gender: editForm.gender,
        role: currentUser.role || "USER",
      };
      const response = await userServ.updateUser(payload);
      const updatedUser = {
        ...currentUser,
        ...(response.data?.content || payload),
      };
      setCurrentUser(updatedUser);
      userLocalStorage.set(updatedUser);
      setIsEditOpen(false);
      alert("Cập nhật thông tin thành công");
    } catch {
      alert("Cập nhật thất bại, kiểm tra lại thông tin hoặc token");
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append("formFile", file);

    setIsUploading(true);
    try {
      const response = await userServ.updateAvatar(formData);
      const updatedAvatar = response.data?.content?.avatar;
      if (updatedAvatar) {
        const updatedUser = { ...currentUser, avatar: updatedAvatar };
        setCurrentUser(updatedUser);
        userLocalStorage.set(updatedUser);
      }
      alert("Cập nhật ảnh đại diện thành công");
    } catch {
      alert("Upload ảnh thất bại, kiểm tra định dạng ảnh hoặc token");
    } finally {
      setIsUploading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-rose-500 transition"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Về trang chủ</span>
          </Link>
          <span className="font-bold text-rose-500 text-lg">Cyberbnb</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit space-y-5">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-28 h-28 rounded-full object-cover border-2 border-slate-200"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-3xl">
                  <FontAwesomeIcon icon={faUser} />
                </div>
              )}

              <label className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow transition">
                <FontAwesomeIcon icon={faCamera} className="text-sm" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              {currentUser.name}
            </h2>
            <p className="text-xs text-slate-500">{currentUser.email}</p>
            {isUploading && (
              <p className="text-xs text-rose-500 mt-1">Đang tải ảnh lên...</p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2.5 text-sm text-slate-600">
            <div className="flex items-center gap-2 text-emerald-600 font-medium">
              <FontAwesomeIcon icon={faCheck} />
              <span>Đã xác minh danh tính</span>
            </div>
            <p>
              <span className="font-semibold text-slate-800">Số điện thoại:</span>{" "}
              {currentUser.phone || "Chưa cập nhật"}
            </p>
            <p>
              <span className="font-semibold text-slate-800">Ngày sinh:</span>{" "}
              {currentUser.birthday?.slice(0, 10) || "Chưa cập nhật"}
            </p>
            <p>
              <span className="font-semibold text-slate-800">Giới tính:</span>{" "}
              {currentUser.gender ? "Nam" : "Nữ"}
            </p>
            <p>
              <span className="font-semibold text-slate-800">Vai trò:</span>{" "}
              {currentUser.role || "USER"}
            </p>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="w-full py-2.5 rounded-xl border border-slate-300 hover:border-rose-500 hover:text-rose-500 text-sm font-semibold flex items-center justify-center gap-2 transition"
          >
            <FontAwesomeIcon icon={faPenToSquare} />
            <span>Chỉnh sửa hồ sơ</span>
          </button>
        </aside>

        <section className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h1 className="text-xl font-bold text-slate-800 mb-1">
              Xin chào, tôi là {currentUser.name}
            </h1>
            <p className="text-sm text-slate-500">
              Quản lý thông tin cá nhân và theo dõi các phòng bạn đã đặt.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FontAwesomeIcon icon={faCalendarCheck} className="text-rose-500" />
                <span>Phòng đã đặt ({bookingList.length})</span>
              </h2>
            </div>

            {bookingList.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm space-y-3">
                <p>Bạn chưa đặt phòng nào.</p>
                <Link
                  to="/"
                  className="inline-block px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-medium transition"
                >
                  Khám phá chỗ ở ngay
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookingList.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl border border-slate-200 hover:border-rose-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition"
                  >
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-slate-800">
                        Mã đặt phòng #{booking.id} — Phòng #{booking.maPhong}
                      </p>
                      <p className="text-slate-600">
                        Nhận phòng:{" "}
                        <span className="font-medium">
                          {booking.ngayDen?.slice(0, 10)}
                        </span>{" "}
                        | Trả phòng:{" "}
                        <span className="font-medium">
                          {booking.ngayDi?.slice(0, 10)}
                        </span>
                      </p>
                      <p className="text-slate-500 text-xs">
                        Số lượng khách: {booking.soLuongKhach}
                      </p>
                    </div>

                    <Link
                      to={`/room-detail/${booking.maPhong}`}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-rose-500 text-white text-xs font-semibold text-center transition"
                    >
                      Xem chi tiết phòng
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {isEditOpen && (
        <div
          onClick={() => setIsEditOpen(false)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <form
            onSubmit={handleUpdateProfile}
            onClick={(event) => event.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5 shadow-xl relative text-sm"
          >
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="absolute top-4 right-5 text-slate-400 hover:text-slate-700"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <h3 className="text-lg font-bold text-slate-800">
              Cập nhật hồ sơ
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Họ tên
              </label>
              <input
                name="name"
                value={editForm.name}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={editForm.email}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Số điện thoại
              </label>
              <input
                name="phone"
                value={editForm.phone}
                onChange={handleFieldChange}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Ngày sinh
                </label>
                <input
                  name="birthday"
                  type="date"
                  value={editForm.birthday}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Giới tính
                </label>
                <select
                  name="gender"
                  value={String(editForm.gender)}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none bg-white"
                >
                  <option value="true">Nam</option>
                  <option value="false">Nữ</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold"
              >
                Lưu thay đổi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}