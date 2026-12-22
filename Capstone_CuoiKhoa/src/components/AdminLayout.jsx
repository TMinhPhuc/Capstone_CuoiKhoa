import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Button, Dropdown } from "antd";

const menuItems = [
  { key: "/admin/users", label: "Quản lý người dùng" },
  { key: "/admin/locations", label: "Quản lý thông tin vị trí" },
  { key: "/admin/rooms", label: "Quản lý thông tin phòng" },
  { key: "/admin/bookings", label: "Quản lý đặt phòng" },
];

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
  };

  const adminMenuItems = [
    {
      key: "profile",
      label: "Cập nhật thông tin",
      onClick: () => navigate("/profile"),
    },
    {
      key: "logout",
      label: "Đăng xuất",
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <header className="h-16 bg-white border-b border-slate-200 px-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-slate-800 tracking-tight">Dashboard</span>
          <Button
            type="text"
            onClick={() => setCollapsed((prev) => !prev)}
            className="text-lg font-bold flex items-center justify-center"
            aria-label="Thu gọn thanh điều hướng"
          >
            ≡
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="text-sm font-medium text-slate-600 hover:text-blue-600 transition"
          >
            Về trang chủ
          </Link>

          <Dropdown menu={{ items: adminMenuItems }} trigger={["click"]} placement="bottomRight">
            <button
              type="button"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <span className="font-medium text-slate-700">Admin</span>
              <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center text-sm font-semibold">
                A
              </div>
              <span className="text-xs text-slate-500">▼</span>
            </button>
          </Dropdown>
        </div>
      </header>

      <div className="flex flex-1">
        <aside
          className={`bg-white border-r border-slate-200 transition-all duration-200 ${
            collapsed ? "w-0 overflow-hidden border-r-0" : "w-64"
          }`}
        >
          <nav className="p-3 flex flex-col gap-1">
            {menuItems.map((item) => {
              const isActive = location.pathname.startsWith(item.key);
              return (
                <Link
                  key={item.key}
                  to={item.key}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-x-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;