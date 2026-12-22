import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumb, Button, Image, Spin } from "antd";
import usePhongStore from "../zustand/usePhongStore";
import useViTriStore from "../zustand/useViTriStore";

const amenityLabels = [
  { key: "wifi", label: "Wi-Fi" },
  { key: "dieuHoa", label: "Điều hòa" },
  { key: "tivi", label: "Tivi" },
  { key: "mayGiat", label: "Máy giặt" },
  { key: "bep", label: "Bếp" },
  { key: "doXe", label: "Đỗ xe" },
  { key: "hoBoi", label: "Hồ bơi" },
  { key: "banLa", label: "Bàn là" },
  { key: "banUi", label: "Bàn ủi" },
];

const ChiTietPhongPage = () => {
  const { id } = useParams();
  const [phongDetail, setPhongDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const getPhongById = usePhongStore((state) => state.getPhongById);
  const allViTri = useViTriStore((state) => state.allViTri);
  const getAllViTri = useViTriStore((state) => state.getAllViTri);

  useEffect(() => {
    if (allViTri.length === 0) {
      getAllViTri();
    }
  }, [allViTri.length, getAllViTri]);

  useEffect(() => {
    let isMounted = true;
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const detail = await getPhongById(id);
        if (isMounted) {
          setPhongDetail(detail);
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
  }, [id, getPhongById]);

  const viTriInfo = allViTri.find((item) => item.id === phongDetail?.maViTri);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Breadcrumb
          items={[
            { title: "Dashboard" },
            {
              title: <Link to="/admin/rooms">Quản lý thông tin phòng</Link>,
            },
            { title: `Chi tiết phòng #${id}` },
          ]}
        />
        <Link to="/admin/rooms">
          <Button>Quay lại danh sách</Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <Spin size="large" />
          <span className="text-sm text-slate-500">Đang tải thông tin phòng...</span>
        </div>
      ) : !phongDetail ? (
        <div className="py-12 text-center text-slate-500">
          Không tìm thấy thông tin phòng yêu cầu.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            {phongDetail.hinhAnh ? (
              <Image
                src={phongDetail.hinhAnh}
                alt={phongDetail.tenPhong}
                className="w-full rounded-xl object-cover border border-slate-200"
              />
            ) : (
              <div className="h-56 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                Chưa có hình ảnh
              </div>
            )}
          </div>

          <div className="lg:col-span-2 flex flex-col gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{phongDetail.tenPhong}</h1>
              <p className="text-sm text-slate-500 mt-1">
                Mã phòng: #{phongDetail.id} | Vị trí:{" "}
                {viTriInfo
                  ? `${viTriInfo.tenViTri}, ${viTriInfo.tinhThanh}`
                  : `Mã ${phongDetail.maViTri}`}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Giá phòng</div>
                <div className="text-base font-semibold text-blue-600">
                  ${phongDetail.giaTien}/đêm
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Khách tối đa</div>
                <div className="text-base font-semibold text-slate-800">
                  {phongDetail.khach} khách
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Phòng ngủ / Giường</div>
                <div className="text-base font-semibold text-slate-800">
                  {phongDetail.phongNgu} / {phongDetail.giuong}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Phòng tắm</div>
                <div className="text-base font-semibold text-slate-800">
                  {phongDetail.phongTam}
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-1">Mô tả</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {phongDetail.moTa || "Chưa có mô tả."}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-2">Tiện ích đi kèm</h2>
              <div className="flex flex-wrap gap-2">
                {amenityLabels.map((item) => (
                  <span
                    key={item.key}
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      phongDetail[item.key]
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-slate-50 text-slate-400 border-slate-200 line-through"
                    }`}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChiTietPhongPage;