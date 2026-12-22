import { useState } from "react";
import { Link } from "react-router-dom";
import { Image } from "antd";

const formatDisplayDate = (dateValue) => {
  if (!dateValue) return "--";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return dateValue;
  return parsed.toLocaleDateString("vi-VN");
};

const getAmenities = (room) => {
  if (!room) return [];
  const items = [];
  if (room.wifi) items.push("Wifi");
  if (room.bep) items.push("Bếp");
  if (room.dieuHoa) items.push("Điều hòa nhiệt độ");
  if (room.mayGiat) items.push("Máy giặt");
  if (room.tivi) items.push("TV");
  if (room.hoBoi) items.push("Hồ bơi");
  if (room.doXe) items.push("Đỗ xe miễn phí");
  return items;
};

const BookedRoomCard = ({ booking }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const room = booking?.roomDetail;
  const images = room?.hinhAnh ? [room.hinhAnh] : [];
  const amenities = getAmenities(room);
  const roomSpecs = [
    `${booking?.soLuongKhach || room?.khach || 1} khách`,
    room?.phongNgu ? `${room.phongNgu} phòng ngủ` : "Phòng studio",
    `${room?.giuong || 1} giường`,
    `${room?.phongTam || 1} phòng tắm`,
  ];

  return (
    <article className="flex flex-col gap-4 border-t border-slate-200 py-6 sm:flex-row sm:gap-5">
      <div className="relative h-52 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-44 sm:w-64">
        {images.length > 0 ? (
          <Image
            src={images[activeSlide]}
            alt={room?.tenPhong || `Phòng #${booking?.maPhong}`}
            width="100%"
            height="100%"
            className="h-full w-full object-cover"
            wrapperClassName="h-full w-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
            Chưa có hình ảnh
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
          {(images.length > 1 ? images : [0, 1, 2, 3, 4]).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                if (images.length > 1) setActiveSlide(index);
              }}
              className={`pointer-events-auto h-1.5 rounded-full transition-all ${
                index === activeSlide
                  ? "w-2 bg-white"
                  : "w-1.5 bg-white/60"
              }`}
              aria-label={`Ảnh ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-slate-500">
                Toàn bộ căn hộ dịch vụ · Mã phòng #{booking?.maPhong}
              </p>
              <Link
                to={`/room-detail/${booking?.maPhong}`}
                className="mt-1 block truncate text-base font-medium text-slate-900 transition hover:text-[#FF385C]"
              >
                {room?.tenPhong || `Phòng đã đặt #${booking?.maPhong}`}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setIsFavorite((prev) => !prev)}
              className="shrink-0 rounded-full p-1.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Yêu thích"
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-5 w-5 transition ${
                  isFavorite
                    ? "fill-[#FF385C] stroke-[#FF385C]"
                    : "fill-none stroke-current"
                }`}
                strokeWidth="1.8"
              >
                <path d="M12 21s-7-4.35-9.33-8.36C.7 9.26 2.4 5 6.3 5c2.12 0 3.74 1.18 4.7 2.45C11.96 6.18 13.58 5 15.7 5c3.9 0 5.6 4.26 3.63 7.64C19 16.65 12 21 12 21z" />
              </svg>
            </button>
          </div>

          <div className="my-2.5 h-px w-8 bg-slate-200" />

          <p className="text-xs text-slate-500">{roomSpecs.join(" · ")}</p>

          {amenities.length > 0 && (
            <p className="mt-1 truncate text-xs text-slate-500">
              {amenities.join(" · ")}
            </p>
          )}

          <p className="mt-2 text-xs text-slate-600">
            Nhận phòng:{" "}
            <span className="font-medium text-slate-800">
              {formatDisplayDate(booking?.ngayDen)}
            </span>{" "}
            — Trả phòng:{" "}
            <span className="font-medium text-slate-800">
              {formatDisplayDate(booking?.ngayDi)}
            </span>
          </p>
        </div>

        <div className="mt-4 flex items-baseline justify-end gap-1">
          <span className="text-lg font-semibold text-slate-900">
            ${room?.giaTien ?? 0}
          </span>
          <span className="text-sm text-slate-600">/ đêm</span>
        </div>
      </div>
    </article>
  );
};

export default BookedRoomCard;