import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faAnglesRight,
  faChevronLeft,
  faChevronRight,
  faMagnifyingGlass,
  faPenToSquare,
  faPlus,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import HeaderBar from "../components/HeaderBar";
import { userServ } from "../services/api";
import { httpsNoLoading } from "../services/config";

const emptyForm = {
  id: 0,
  name: "",
  email: "",
  password: "",
  phone: "",
  birthday: "",
  gender: true,
  role: "USER",
};

export default function UserManagePage() {
  const [userList, setUserList] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [totalRow, setTotalRow] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(totalRow / pageSize));

  useEffect(() => {
    loadUsers(keyword, pageIndex);
  }, [pageIndex]);

  const loadUsers = async (searchKey = keyword, page = pageIndex) => {
    setIsLoading(true);
    try {
      const cleanKeyword = searchKey.trim();
      const params = {
        pageIndex: page,
        pageSize,
      };
      if (cleanKeyword) {
        params.keyword = cleanKeyword;
      }

      const response = await httpsNoLoading.get("/users/phan-trang-tim-kiem", {
        params,
      });
      const content = response.data?.content;
      setUserList(content?.data || []);
      setTotalRow(content?.totalRow || 0);
    } catch {
      alert("Không tải được danh sách người dùng");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoToPage = (targetPage) => {
    const safePage = Math.min(Math.max(1, Number(targetPage) || 1), totalPages);
    if (safePage === pageIndex) return;
    setPageIndex(safePage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (pageIndex === 1) {
      loadUsers(keyword, 1);
    } else {
      setPageIndex(1);
    }
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true);
    setFormData({
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      birthday: user.birthday?.slice(0, 10) || "",
      gender: Boolean(user.gender),
      role: user.role || "USER",
    });
    setIsModalOpen(true);
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: name === "gender" ? value === "true" : value,
    });
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();
    try {
      if (isEditMode) {
        await userServ.updateUser({
          id: formData.id,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          birthday: formData.birthday,
          gender: formData.gender,
          role: formData.role,
        });
        alert("Cập nhật người dùng thành công");
      } else {
        await userServ.createNewUser({
          id: 0,
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          phone: formData.phone.trim(),
          birthday: formData.birthday,
          gender: formData.gender,
          role: formData.role,
        });
        alert("Thêm người dùng thành công");
      }
      setIsModalOpen(false);
      loadUsers(keyword, pageIndex);
    } catch (error) {
      const serverMsg = error?.response?.data?.content;
      alert(serverMsg || "Thao tác thất bại, kiểm tra dữ liệu hoặc token");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm(`Xác nhận xóa người dùng #${userId}?`)) {
      return;
    }
    try {
      await userServ.deleteUser(userId);
      alert("Đã xóa người dùng");
      loadUsers(keyword, pageIndex);
    } catch (error) {
      const serverMsg = error?.response?.data?.content;
      alert(serverMsg || "Xóa thất bại");
    }
  };

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, pageIndex - 1, pageIndex, pageIndex + 1]);
    return [...pages]
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <HeaderBar />

      <main className="max-w-6xl w-full mx-auto px-4 py-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              Quản lý người dùng
            </h1>
            <p className="text-xs text-slate-500">
              Tổng cộng {totalRow} tài khoản
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="flex gap-1.5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Tìm theo tên..."
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  className="w-52 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-rose-400"
                />
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-2.5 top-2.5 text-slate-400 text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500 text-white text-xs font-medium transition cursor-pointer"
              >
                Tìm
              </button>
            </form>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>Thêm người dùng</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/80 text-[11px] uppercase text-slate-600">
                <th className="w-16 py-2.5 px-3">ID</th>
                <th className="w-44 py-2.5 px-3">Họ tên</th>
                <th className="w-56 py-2.5 px-3">Email</th>
                <th className="w-28 py-2.5 px-3">SĐT</th>
                <th className="w-28 py-2.5 px-3">Ngày sinh</th>
                <th className="w-24 py-2.5 px-3">Vai trò</th>
                <th className="w-24 py-2.5 px-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : userList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Không tìm thấy người dùng nào.
                  </td>
                </tr>
              ) : (
                userList.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 transition">
                    <td className="py-2 px-3 font-medium text-slate-700 truncate">
                      {user.id}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={
                            user.avatar ||
                            "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                          }
                          alt={user.name}
                          className="w-6 h-6 rounded-full object-cover bg-slate-200 shrink-0"
                        />
                        <span
                          title={user.name}
                          className="font-semibold text-slate-800 truncate"
                        >
                          {user.name}
                        </span>
                      </div>
                    </td>
                    <td
                      title={user.email}
                      className="py-2 px-3 text-slate-600 truncate"
                    >
                      {user.email}
                    </td>
                    <td className="py-2 px-3 text-slate-600 truncate">
                      {user.phone || "—"}
                    </td>
                    <td className="py-2 px-3 text-slate-600 truncate">
                      {user.birthday?.slice(0, 10) || "—"}
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          user.role === "ADMIN"
                            ? "bg-rose-100 text-rose-600"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.role || "USER"}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="px-2 py-1 rounded border border-slate-200 text-slate-600 hover:border-amber-500 hover:text-amber-600 transition cursor-pointer"
                        title="Sửa"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(user.id)}
                        className="px-2 py-1 rounded border border-slate-200 text-slate-600 hover:border-rose-500 hover:text-rose-500 transition cursor-pointer"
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
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
            <button
              type="button"
              onClick={() => handleGoToPage(1)}
              disabled={pageIndex <= 1 || isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faAnglesLeft} />
              <span>Đầu</span>
            </button>

            <button
              type="button"
              onClick={() => handleGoToPage(pageIndex - 1)}
              disabled={pageIndex <= 1 || isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
              <span>Trước</span>
            </button>

            {visiblePages.map((page, idx) => {
              const prevPage = visiblePages[idx - 1];
              const showDots = prevPage && page - prevPage > 1;
              return (
                <span key={page} className="inline-flex items-center gap-1.5">
                  {showDots && (
                    <span className="px-1 text-xs text-slate-400">...</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleGoToPage(page)}
                    disabled={isLoading}
                    className={`min-w-[32px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      page === pageIndex
                        ? "bg-rose-500 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-rose-500 hover:text-rose-500"
                    }`}
                  >
                    {page}
                  </button>
                </span>
              );
            })}

            <button
              type="button"
              onClick={() => handleGoToPage(pageIndex + 1)}
              disabled={pageIndex >= totalPages || isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              <span>Sau</span>
              <FontAwesomeIcon icon={faChevronRight} />
            </button>

            <button
              type="button"
              onClick={() => handleGoToPage(totalPages)}
              disabled={pageIndex >= totalPages || isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
            >
              <span>Cuối</span>
              <FontAwesomeIcon icon={faAnglesRight} />
            </button>

            <span className="text-xs text-slate-500 ml-2">
              Trang {pageIndex} / {totalPages}
            </span>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <form
            onSubmit={handleSaveUser}
            onClick={(event) => event.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl relative text-sm"
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-5 text-slate-400 hover:text-slate-700"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <h2 className="text-base font-bold text-slate-800">
              {isEditMode
                ? `Cập nhật người dùng #${formData.id}`
                : "Thêm người dùng mới"}
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Họ tên
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleFieldChange}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleFieldChange}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
              />
            </div>

            {!isEditMode && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mật khẩu
                </label>
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleFieldChange}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Số điện thoại
                </label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Ngày sinh
                </label>
                <input
                  name="birthday"
                  type="date"
                  value={formData.birthday}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Giới tính
                </label>
                <select
                  name="gender"
                  value={String(formData.gender)}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none bg-white"
                >
                  <option value="true">Nam</option>
                  <option value="false">Nữ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Vai trò
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleFieldChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none bg-white"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 rounded-lg border border-slate-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold"
              >
                {isEditMode ? "Lưu thay đổi" : "Tạo mới"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}