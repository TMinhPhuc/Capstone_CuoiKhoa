import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import {
  userAdminLocalStorage,
  userLocalStorage,
} from "../services/localService";
import useAuthStore from "../zustand/useAuthStore";

const navItems = [
  { label: "Home", to: "/" },
  { label: "About", to: "/rooms" },
  { label: "Services", to: "/rooms" },
  { label: "Pricing", to: "/rooms" },
  { label: "Contact", to: "/" },
];

export default function HeaderBar({
  isTransparent = false,
  authTick = 0,
  onOpenLogin,
  onOpenRegister,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const storeUser = useAuthStore((state) => state.userInfo);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(
    () => userLocalStorage.get() || storeUser
  );

  useEffect(() => {
    setCurrentUser(userLocalStorage.get() || storeUser);
  }, [authTick, storeUser]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    userLocalStorage.remove();
    userAdminLocalStorage.remove();
    localStorage.removeItem("accessToken");
    useAuthStore.setState({ userInfo: null });
    setCurrentUser(null);
    setIsMenuOpen(false);
    navigate("/");
  };

  const useDarkText = !isTransparent || isScrolled;

  return (
    <header
      className={`w-full z-40 transition-all duration-300 ${
        isTransparent
          ? isScrolled
            ? "fixed top-0 left-0 bg-white text-slate-800 shadow-sm border-b border-slate-100"
            : "fixed top-0 left-0 bg-transparent text-white"
          : "sticky top-0 bg-white text-slate-800 border-b border-slate-200 shadow-sm"
      }`}
    >
      <div className="Container80 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <svg
            viewBox="0 0 40 40"
            className="w-8 h-8 shrink-0"
            aria-hidden="true"
          >
            <polygon points="20,3 35,11 20,19 5,11" fill="#facc15" />
            <polygon points="5,11 20,19 20,36 5,28" fill="#7f1d1d" />
            <polygon points="35,11 20,19 20,36 35,28" fill="#450a0a" />
          </svg>
          <span className="text-2xl font-bold text-[#ff5a5f] tracking-tight">
            CyberSoft
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              item.label === "Home" && location.pathname === "/";
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`transition ${
                  isActive
                    ? "text-[#ff5a5f]"
                    : useDarkText
                    ? "text-slate-800 hover:text-[#ff5a5f]"
                    : "text-white hover:text-[#ff5a5f]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-2.5 focus:outline-none cursor-pointer"
          >
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-300"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-[#1e293b] text-white flex items-center justify-center text-xs">
                <FontAwesomeIcon icon={faUser} />
              </span>
            )}

            <span
              className={`text-sm font-bold tracking-wide ${
                useDarkText ? "text-slate-900" : "text-white"
              }`}
            >
              {currentUser ? currentUser.name : "Tài khoản"}
            </span>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-3 w-56 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-left">
              {currentUser ? (
                <>
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Hồ sơ cá nhân
                  </Link>

                  <Link
                    to="/rooms"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Danh sách phòng
                  </Link>

                  <Link
                    to="/admin/users"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Quản lý người dùng
                  </Link>

                  <Link
                    to="/admin/rooms"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Quản lý phòng
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm font-medium text-rose-500 hover:bg-slate-100 border-t border-slate-100 mt-1"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Đăng nhập
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onOpenRegister?.();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    Đăng ký
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}