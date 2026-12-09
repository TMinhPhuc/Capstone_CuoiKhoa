import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faImage,
  faMagnifyingGlass,
  faPenToSquare,
  faPlus,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { locationServ, roomServ } from "../services/api";

const emptyRoomForm = {
  id: 0,
  tenPhong: "",
  khach: 2,
  phongNgu: 1,
  giuong: 1,
  phongTam: 1,
  moTa: "",
  giaTien: 30,
  mayGiat: true,
  banLa: true,
  tivi: true,
  dieuHoa: true,
  wifi: true,
  bep: true,
  doXe: false,
  hoBoi: false,
  banUi: true,
  maViTri: 1,
  hinhAnh: "",
};

const amenityFields = [
  ["wifi", "Wifi"],
  ["dieuHoa", "Điều hòa"],
  ["bep", "Bếp"],
  ["mayGiat", "Máy giặt"],
  ["tivi", "Tivi"],
  ["doXe", "Đỗ xe"],
  ["hoBoi", "Hồ bơi"],
  ["banLa", "Bàn là"],
];

export default function AdminRoomPage() {
  const [roomList, setRoomList] = useState([]);
  const [locationList, setLocationList] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState(emptyRoomForm);

  const pageSize = 10;

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [roomsRes, locRes] = await Promise.all([
        roomServ.getAllRooms(),
        locationServ.getAllLocations(),
      ]);
      setRoomList(roomsRes.data?.content || []);
      setLocationList(locRes.data?.content || []);
    } catch {
      alert("Không tải được danh sách phòng");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRooms = roomList.filter((room) =>
    room.tenPhong?.toLowerCase().includes(keyword.trim().toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / pageSize));
  const paginatedRooms = filteredRooms.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openCreateModal = () => {
    setIsEditMode(false);
    setFormData({
      ...emptyRoomForm,
      maViTri: locationList[0]?.id || 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (room) => {
    setIsEditMode(true);
    setFormData({ ...emptyRoomForm, ...room });
    setIsModalOpen(true);
  };

  const handleFieldChange = (event) => {
    const { name, value, type, checked } = event.target;
    if (type === "checkbox") {
      setFormData({ ...formData, [name]: checked });
      return;
    }
    const numberFields = [
      "khach",
      "phongNgu",
      "giuong",
      "phongTam",
      "giaTien",
      "maViTri",
    ];
    setFormData({
      ...formData,
      [name]: numberFields.includes(name) ? Number(value) : value,
    });
  };

  const handleSaveRoom = async (event) => {
    event.preventDefault();
    try {
      if (isEditMode) {
        await roomServ.updateRoom(formData);
        alert("Cập nhật phòng thành công");
      } else {
        await roomServ.createRoom({ ...formData, id: 0 });
        alert("Thêm phòng mới thành công");
      }
      setIsModalOpen(false);
      loadInitialData();
    } catch (error) {
      const serverMsg = error?.response?.data?.content;
      alert(serverMsg || "Lưu phòng thất bại, kiểm tra quyền ADMIN hoặc dữ liệu");
    }
  };

  const handleUploadPhoto = async (roomId, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("formFile", file);
    try {
      await roomServ.uploadPhotoRoom(roomId, uploadData);
      alert("Cập nhật hình phòng thành công");
      loadInitialData();
    } catch {
      alert("Upload hình thất bại");
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm(`Xác nhận xóa phòng #${roomId}?`)) return;
    try {
      await roomServ.deleteRoom(roomId);
      alert("Đã xóa phòng");
      loadInitialData();
    } catch {
      alert("Xóa phòng thất bại");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-xl font-bold text-rose-500">
              Cyberbnb Admin
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link
                to="/admin/users"
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition"
              >
                Quản lý người dùng
              </Link>
              <Link
                to="/admin/rooms"
                className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-semibold"
              >
                Quản lý phòng
              </Link>
            </nav>
          </div>

          <Link
            to="/"
            className="text-sm font-medium text-slate-600 hover:text-rose-500 transition"
          >
            Về trang chủ
          </Link>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Quản lý phòng thuê
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Tổng cộng {filteredRooms.length} phòng
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold shadow-sm transition"
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Thêm phòng mới</span>
          </button>
        </div>

        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Tìm theo tên phòng..."
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-rose-400"
          />
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3 top-3.5 text-slate-400 text-xs"
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Hình ảnh</th>
                <th className="py-3.5 px-4">Tên phòng</th>
                <th className="py-3.5 px-4">Khách / Phòng</th>
                <th className="py-3.5 px-4">Giá / đêm</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : paginatedRooms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    Không có phòng nào.
                  </td>
                </tr>
              ) : (
                paginatedRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-medium text-slate-700">
                      #{room.id}
                    </td>
                    <td className="py-3 px-4">
                      <img
                        src={room.hinhAnh}
                        alt={room.tenPhong}
                        className="w-20 h-14 rounded-lg object-cover bg-slate-100"
                      />
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800 max-w-xs truncate">
                      {room.tenPhong}
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs">
                      {room.khach} khách • {room.phongNgu} PN • {room.phongTam} PT
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      ${room.giaTien}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <label
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:border-sky-500 hover:text-sky-600 cursor-pointer transition"
                        title="Đổi ảnh phòng"
                      >
                        <FontAwesomeIcon icon={faImage} />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadPhoto(room.id, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => openEditModal(room)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:border-amber-500 hover:text-amber-600 transition"
                        title="Sửa"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(room.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:border-rose-500 hover:text-rose-500 transition"
                        title="Xóa"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-sm disabled:opacity-40"
            >
              Trước
            </button>
            <span className="text-sm text-slate-600 px-2">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-sm disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <form
            onSubmit={handleSaveRoom}
            onClick={(event) => event.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3.5 shadow-xl relative text-sm max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-5 text-slate-400 hover:text-slate-700"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <h2 className="text-lg font-bold text-slate-800">
              {isEditMode ? `Cập nhật phòng #${formData.id}` : "Thêm phòng mới"}
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tên phòng
              </label>
              <input
                name="tenPhong"
                value={formData.tenPhong}
                onChange={handleFieldChange}
                required
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Khu vực / Vị trí
                </label>
                <select
                  name="maViTri"
                  value={formData.maViTri}
                  onChange={handleFieldChange}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none bg-white"
                >
                  {locationList.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.tenViTri} - {loc.tinhThanh}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Giá tiền ($ / đêm)
                </label>
                <input
                  name="giaTien"
                  type="number"
                  min={1}
                  value={formData.giaTien}
                  onChange={handleFieldChange}
                  required
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Khách</label>
                <input
                  name="khach"
                  type="number"
                  min={1}
                  value={formData.khach}
                  onChange={handleFieldChange}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">P.Ngủ</label>
                <input
                  name="phongNgu"
                  type="number"
                  min={1}
                  value={formData.phongNgu}
                  onChange={handleFieldChange}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Giường</label>
                <input
                  name="giuong"
                  type="number"
                  min={1}
                  value={formData.giuong}
                  onChange={handleFieldChange}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">P.Tắm</label>
                <input
                  name="phongTam"
                  type="number"
                  min={1}
                  value={formData.phongTam}
                  onChange={handleFieldChange}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Link hình ảnh (URL)
              </label>
              <input
                name="hinhAnh"
                value={formData.hinhAnh}
                onChange={handleFieldChange}
                placeholder="https://..."
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Mô tả
              </label>
              <textarea
                name="moTa"
                rows={2}
                value={formData.moTa}
                onChange={handleFieldChange}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-600 mb-1.5">
                Tiện nghi
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {amenityFields.map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-1.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      name={key}
                      checked={Boolean(formData[key])}
                      onChange={handleFieldChange}
                      className="accent-rose-500"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold"
              >
                {isEditMode ? "Lưu thay đổi" : "Tạo phòng"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}