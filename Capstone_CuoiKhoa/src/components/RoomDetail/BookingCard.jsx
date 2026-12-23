import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DatePicker, Divider, Popover, message } from "antd";
import {
  DownOutlined,
  FlagOutlined,
  MinusOutlined,
  PlusOutlined,
  StarFilled,
  UpOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import useRoomDetailStore from "../../zustand/useRoomDetailStore";

const { RangePicker } = DatePicker;
const MAX_VALID_BOOKING_DAYS = 60;

const getUserFromToken = (token) => {
  if (!token) return null;
  try {
    const rawToken = token.replace(/^Bearer\s+/i, "").trim();
    const payloadPart = rawToken.split(".")[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split("")
        .map((char) => "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

const BookingCard = ({ roomDetail, averageRating, totalReviews }) => {
  const navigate = useNavigate();
  const { bookedList, isBooking, createBooking } = useRoomDetailStore();

  const [dateRange, setDateRange] = useState(null);
  const [guestCount, setGuestCount] = useState(1);
  const [isGuestPopoverOpen, setIsGuestPopoverOpen] = useState(false);

  const pricePerNight = roomDetail?.giaTien || 0;
  const maxGuests = roomDetail?.khach || 1;
  const today = dayjs().startOf("day");

  const validBookedList = (bookedList || []).filter((booking) => {
    if (!booking?.ngayDen || !booking?.ngayDi) return false;
    const start = dayjs(booking.ngayDen).startOf("day");
    const end = dayjs(booking.ngayDi).startOf("day");
    if (!start.isValid() || !end.isValid()) return false;
    const diffDays = end.diff(start, "day");
    if (diffDays < 1 || diffDays > MAX_VALID_BOOKING_DAYS) return false;
    return end.isAfter(today, "day");
  });

  const isDateBooked = (currentDate) => {
    if (!currentDate || !validBookedList.length) return false;
    const target = currentDate.startOf("day");

    return validBookedList.some((booking) => {
      const start = dayjs(booking.ngayDen).startOf("day");
      const end = dayjs(booking.ngayDi).startOf("day");
      return (
        target.isSame(start, "day") ||
        (target.isAfter(start, "day") && target.isBefore(end, "day"))
      );
    });
  };

  const disabledDate = (current) => {
    if (!current) return false;
    const isPast = current.startOf("day").isBefore(today);
    return isPast || isDateBooked(current);
  };

  const findOverlapBooking = (startDate, endDate) => {
    if (!startDate || !endDate || !validBookedList.length) return null;
    const reqStart = startDate.startOf("day");
    const reqEnd = endDate.startOf("day");

    return (
      validBookedList.find((booking) => {
        const bookedStart = dayjs(booking.ngayDen).startOf("day");
        const bookedEnd = dayjs(booking.ngayDi).startOf("day");
        return (
          reqStart.isBefore(bookedEnd, "day") &&
          reqEnd.isAfter(bookedStart, "day")
        );
      }) || null
    );
  };

  const handleDateChange = (dates) => {
    if (!dates || !dates[0] || !dates[1]) {
      setDateRange(null);
      return;
    }

    const [startDate, endDate] = dates;

    if (endDate.startOf("day").diff(startDate.startOf("day"), "day") < 1) {
      message.warning("Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.");
      setDateRange(null);
      return;
    }

    const conflictBooking = findOverlapBooking(startDate, endDate);
    if (conflictBooking) {
      message.warning(
        `Phòng đã có người đặt từ ${dayjs(conflictBooking.ngayDen).format("DD/MM/YYYY")} đến ${dayjs(conflictBooking.ngayDi).format("DD/MM/YYYY")}. Vui lòng chọn khoảng ngày khác.`
      );
      setDateRange(null);
      return;
    }

    setDateRange(dates);
  };

  const totalNights =
    dateRange?.[0] && dateRange?.[1]
      ? dateRange[1].startOf("day").diff(dateRange[0].startOf("day"), "day")
      : 0;

  const roomSubTotal = pricePerNight * totalNights;
  const serviceFee = totalNights > 0 ? Math.round(roomSubTotal * 0.14) : 0;
  const totalPrice = roomSubTotal + serviceFee;

  const handleBooking = async () => {
    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      message.warning("Vui lòng đăng nhập để thực hiện đặt phòng.");
      navigate("/login");
      return;
    }

    if (!dateRange || totalNights < 1) {
      message.warning("Vui lòng chọn ngày nhận phòng và ngày trả phòng.");
      return;
    }

    if (guestCount < 1 || guestCount > maxGuests) {
      message.warning(`Số lượng khách phải từ 1 đến ${maxGuests} người.`);
      return;
    }

    const tokenUser = getUserFromToken(accessToken);
    const userId = Number(
      tokenUser?.id ??
        tokenUser?.userId ??
        tokenUser?.nameid ??
        tokenUser?.sub ??
        0
    );

    const payload = {
      maPhong: roomDetail?.id,
      ngayDen: dateRange[0].toISOString(),
      ngayDi: dateRange[1].toISOString(),
      soLuongKhach: guestCount,
      maNguoiDung: userId,
    };

    const isSuccess = await createBooking(payload);
    if (isSuccess) {
      setDateRange(null);
      setGuestCount(1);
    }
  };

  const guestPopoverContent = (
    <div className="w-72 p-1">
      <div className="flex items-center justify-between py-2">
        <div>
          <div className="font-semibold text-slate-800">Người lớn</div>
          <div className="text-xs text-slate-500">
            Từ 13 tuổi trở lên (Tối đa {maxGuests} khách)
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            shape="circle"
            size="small"
            icon={<MinusOutlined />}
            disabled={guestCount <= 1}
            onClick={() => setGuestCount((prev) => Math.max(1, prev - 1))}
          />
          <span className="w-5 text-center font-medium text-slate-800">
            {guestCount}
          </span>
          <Button
            shape="circle"
            size="small"
            icon={<PlusOutlined />}
            disabled={guestCount >= maxGuests}
            onClick={() => setGuestCount((prev) => Math.min(maxGuests, prev + 1))}
          />
        </div>
      </div>

      <div className="mt-2 flex justify-end border-t border-slate-100 pt-2">
        <Button
          type="link"
          size="small"
          className="font-semibold text-slate-800"
          onClick={() => setIsGuestPopoverOpen(false)}
        >
          Đóng
        </Button>
      </div>
    </div>
  );

  return (
    <div className="sticky top-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <div>
            <span className="text-2xl font-bold text-slate-900">
              ${pricePerNight}
            </span>
            <span className="text-sm text-slate-600"> / đêm</span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <StarFilled className="text-rose-500" />
            <span className="font-semibold text-slate-800">{averageRating}</span>
            <span className="text-slate-400">·</span>
            <span className="underline text-slate-500">
              {totalReviews} đánh giá
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-300">
          <div className="border-b border-slate-300 p-2.5">
            <div className="mb-1 flex justify-between px-1 text-[10px] font-bold uppercase tracking-wide text-slate-700">
              <span>Nhận phòng</span>
              <span>Trả phòng</span>
            </div>
            <RangePicker
              value={dateRange}
              onChange={handleDateChange}
              disabledDate={disabledDate}
              format="DD/MM/YYYY"
              placeholder={["Chọn ngày đến", "Chọn ngày đi"]}
              variant="borderless"
              className="w-full p-0"
            />
          </div>

          <Popover
            content={guestPopoverContent}
            trigger="click"
            placement="bottom"
            open={isGuestPopoverOpen}
            onOpenChange={(visible) => setIsGuestPopoverOpen(visible)}
          >
            <div className="flex cursor-pointer items-center justify-between px-3.5 py-2.5 transition hover:bg-slate-50">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wide text-slate-700">
                  Khách
                </div>
                <div className="text-sm text-slate-800">{guestCount} khách</div>
              </div>
              {isGuestPopoverOpen ? (
                <UpOutlined className="text-xs text-slate-600" />
              ) : (
                <DownOutlined className="text-xs text-slate-600" />
              )}
            </div>
          </Popover>
        </div>

        <Button
          type="primary"
          size="large"
          block
          loading={isBooking}
          onClick={handleBooking}
          className="mt-4 h-12 rounded-xl border-none bg-rose-500 text-base font-semibold hover:!bg-rose-600"
        >
          Đặt phòng
        </Button>

        <p className="mt-3 text-center text-xs text-slate-500">
          Bạn vẫn chưa bị trừ tiền
        </p>

        {totalNights > 0 && (
          <div className="mt-5 space-y-3 text-sm text-slate-700">
            <div className="flex items-center justify-between">
              <span className="underline">
                ${pricePerNight} x {totalNights} đêm
              </span>
              <span>${roomSubTotal}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="underline">Phí dịch vụ</span>
              <span>${serviceFee}</span>
            </div>
            <Divider className="my-3" />
            <div className="flex items-center justify-between text-base font-bold text-slate-900">
              <span>Tổng trước thuế</span>
              <span>${totalPrice}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
        <FlagOutlined />
        <button
          type="button"
          onClick={() => message.info("Cảm ơn bạn! Chúng tôi đã ghi nhận phản hồi.")}
          className="cursor-pointer underline hover:text-slate-800"
        >
          Báo cáo nhà/phòng cho thuê này
        </button>
      </div>
    </div>
  );
};

export default BookingCard;