import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumb, Button, Spin } from "antd";
import useDatPhongStore from "../zustand/useDatPhongStore";

const formatDateDisplay = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
};

export default function ChiTietDatPhongPage() {
  const { id } = useParams();
  const [bookingDetail, setBookingDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const getDatPhongById = useDatPhongStore((state) => state.getDatPhongById);

  useEffect(() => {
    let isMounted = true;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const detail = await getDatPhongById(id);
        if (isMounted) {
          setBookingDetail(detail);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [id, getDatPhongById]);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Breadcrumb
          items={[
            { title: "Dashboard" },
            {
              title: <Link to="/admin/bookings">Quản lý đặt phòng</Link>,
            },
            { title: `Chi tiết đặt phòng #${id}` },
          ]}
        />
        <Link to="/admin/bookings">
          <Button>Quay lại danh sách</Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <Spin size="large" />
          <span className="text-sm text-slate-500">Đang tải thông tin đặt phòng...</span>
        </div>
      ) : !bookingDetail ? (
        <div className="py-12 text-center text-slate-500">
          Không tìm thấy thông tin đơn đặt phòng yêu cầu.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Đơn đặt phòng #{bookingDetail.id}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Mã người dùng: #{bookingDetail.maNguoiDung}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Mã phòng</div>
              <div className="text-base font-semibold text-blue-600 mt-1">
                <Link to={`/admin/rooms/${bookingDetail.maPhong}`} className="hover:underline">
                  Phòng #{bookingDetail.maPhong}
                </Link>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Ngày đến</div>
              <div className="text-base font-semibold text-slate-800 mt-1">
                {formatDateDisplay(bookingDetail.ngayDen)}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Ngày đi</div>
              <div className="text-base font-semibold text-slate-800 mt-1">
                {formatDateDisplay(bookingDetail.ngayDi)}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Số lượng khách</div>
              <div className="text-base font-semibold text-slate-800 mt-1">
                {bookingDetail.soLuongKhach} khách
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}