import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faUser } from "@fortawesome/free-solid-svg-icons";
import { locationServ } from "../services/api";
import { getAllRooms, getRoomsByLocation } from "../services/roomService";
import { userLocalStorage } from "../services/localService";

const ITEMS_PER_PAGE = 10;

const buildAmenityList = (room) => {
  const map = [
    ["wifi", "Wifi"],
    ["bep", "Bếp"],
    ["dieuHoa", "Điều hòa nhiệt độ"],
    ["mayGiat", "Máy giặt"],
    ["tivi", "Tivi"],
    ["doXe", "Đỗ xe"],
    ["hoBoi", "Hồ bơi"],
    ["banLa", "Bàn là"],
  ];
  return map.filter(([key]) => room[key]).map(([, label]) => label);
};

export default function RoomListPage() {
  const { locationId } = useParams();
  const [roomList, setRoomList] = useState([]);
  const [locationInfo, setLocationInfo] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const currentUser = userLocalStorage.get();

  useEffect(() => {
    setCurrentPage(1);
    loadRoomData();
  }, [locationId]);

  const loadRoomData = async () => {
    setIsLoading(true);
    try {
      if (!locationId) {
        const rooms = await getAllRooms();
        setRoomList(Array.isArray(rooms) ? rooms : []);
        setLocationInfo(null);
        return;
      }

      const [rooms, locRes] = await Promise.all([
        getRoomsByLocation(locationId),
        locationServ.getLocationByID(locationId).catch(() => null),
      ]);
      setRoomList(Array.isArray(rooms) ? rooms : []);
      setLocationInfo(locRes?.data?.content || null);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (event, roomId) => {
    event.preventDefault();
    setFavoriteIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [...prev, roomId]
    );
  };

  const totalPages = Math.ceil(roomList.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedRooms = roomList.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const areaName =
    locationInfo?.tinhThanh || locationInfo?.tenViTri || "Việt Nam";
  const mapQuery = encodeURIComponent(
    locationInfo
      ? `${locationInfo.tenViTri}, ${locationInfo.tinhThanh}, ${locationInfo.quocGia || "Việt Nam"}`
      : "Hồ Chí Minh, Việt Nam"
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="text-xl font-bold text-rose-500">
            Cyberbnb
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
            <Link to="/" className="hover:text-rose-500 transition">
              Trang chủ
            </Link>
            <Link to="/rooms" className="text-rose-500">
              Danh sách phòng
            </Link>
            {currentUser?.role === "ADMIN" && (
              <Link to="/admin/users" className="hover:text-rose-500 transition">
                Quản trị
              </Link>
            )}
          </nav>

          <Link
            to={currentUser ? "/profile" : "/"}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 hover:shadow-sm transition text-sm font-medium text-slate-800"
          >
            <span className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs">
              <FontAwesomeIcon icon={faUser} />
            </span>
            <span className="max-w-[120px] truncate">
              {currentUser?.name || "Tài khoản"}
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500">
                Có {roomList.length} chỗ ở tại {areaName}
              </p>
              <h1 className="text-2xl font-bold text-slate-900 mt-1">
                Chỗ ở tại khu vực bản đồ đã chọn
              </h1>
            </div>
            {totalPages > 1 && (
              <span className="text-xs text-slate-500">
                Trang {currentPage} / {totalPages}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Đang tải danh sách phòng...
            </div>
          ) : roomList.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-300 rounded-2xl text-sm text-slate-500 space-y-3">
              <p>Chưa có phòng nào tại khu vực này.</p>
              <Link
                to="/"
                className="inline-block px-4 py-2 rounded-lg bg-rose-500 text-white font-medium hover:bg-rose-600 transition"
              >
                Chọn khu vực khác
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {paginatedRooms.map((room) => {
                  const amenities = buildAmenityList(room);
                  const isFav = favoriteIds.includes(room.id);

                  return (
                    <Link
                      key={room.id}
                      to={`/room-detail/${room.id}`}
                      className="group flex flex-col sm:flex-row gap-4 p-3.5 rounded-2xl border border-slate-200 hover:shadow-md transition bg-white"
                    >
                      <div className="relative sm:w-64 h-48 shrink-0 rounded-xl overflow-hidden bg-slate-100 grid grid-cols-3 gap-1">
                        <img
                          src={room.hinhAnh}
                          alt={room.tenPhong}
                          className="col-span-2 w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="col-span-1 grid grid-rows-2 gap-1 h-full">
                          <img
                            src={room.hinhAnh}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          <img
                            src={room.hinhAnh}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 text-xs font-semibold text-slate-800 shadow-sm">
                          Khách yêu thích
                        </span>
                        <button
                          type="button"
                          onClick={(event) => toggleFavorite(event, room.id)}
                          className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition ${
                            isFav
                              ? "bg-rose-500 text-white"
                              : "bg-black/40 text-white hover:bg-black/60"
                          }`}
                        >
                          <FontAwesomeIcon icon={faHeart} className="text-xs" />
                        </button>
                      </div>

                      <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                        <div className="space-y-1.5">
                          <p className="text-xs text-slate-500">
                            Toàn bộ dịch vụ căn hộ tại {areaName}
                          </p>
                          <h2 className="text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-rose-500 transition">
                            {room.tenPhong}
                          </h2>
                          <p className="text-xs text-slate-600">
                            {room.khach} khách • {room.phongNgu} phòng ngủ •{" "}
                            {room.giuong} giường • {room.phongTam} phòng tắm
                          </p>
                          {amenities.length > 0 && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {amenities.join(" • ")}
                            </p>
                          )}
                        </div>

                        <div className="flex justify-end items-baseline gap-1 pt-3">
                          <span className="text-base font-bold text-slate-900">
                            ${room.giaTien}
                          </span>
                          <span className="text-xs text-slate-500">/ đêm</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-4 pb-2">
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition"
                  >
                    Trước
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-rose-500 text-white shadow-sm"
                            : "border border-slate-200 text-slate-700 hover:border-rose-500 hover:text-rose-500"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:border-rose-500 hover:text-rose-500 disabled:opacity-40 disabled:pointer-events-none transition"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 h-[520px] lg:h-[calc(100vh-120px)] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            <iframe
              title={`Bản đồ ${areaName}`}
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </main>
    </div>
  );
}