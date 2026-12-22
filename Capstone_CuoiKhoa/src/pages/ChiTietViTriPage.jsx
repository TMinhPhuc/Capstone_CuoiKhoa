import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumb, Button, Image, Spin } from "antd";
import useViTriStore from "../zustand/useViTriStore";

const ChiTietViTriPage = () => {
  const { id } = useParams();
  const [viTriDetail, setViTriDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const getViTriById = useViTriStore((state) => state.getViTriById);

  useEffect(() => {
    let isMounted = true;
    const fetchDetail = async () => {
      setLoading(true);
      const detail = await getViTriById(id);
      if (isMounted) {
        setViTriDetail(detail);
        setLoading(false);
      }
    };
    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [id, getViTriById]);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Breadcrumb
          items={[
            { title: "Dashboard" },
            {
              title: <Link to="/admin/locations">Quản lý thông tin vị trí</Link>,
            },
            { title: `Chi tiết vị trí #${id}` },
          ]}
        />
        <Link to="/admin/locations">
          <Button>Quay lại danh sách</Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spin size="large" tip="Đang tải thông tin vị trí..." />
        </div>
      ) : !viTriDetail ? (
        <div className="py-12 text-center text-slate-500">
          Không tìm thấy thông tin vị trí yêu cầu.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            {viTriDetail.hinhAnh ? (
              <Image
                src={viTriDetail.hinhAnh}
                alt={viTriDetail.tenViTri}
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
              <h1 className="text-2xl font-bold text-slate-800">{viTriDetail.tenViTri}</h1>
              <p className="text-sm text-slate-500 mt-1">Mã vị trí: #{viTriDetail.id}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Tỉnh / Thành phố</div>
                <div className="text-base font-semibold text-slate-800 mt-1">
                  {viTriDetail.tinhThanh || "Chưa cập nhật"}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Quốc gia</div>
                <div className="text-base font-semibold text-slate-800 mt-1">
                  {viTriDetail.quocGia || "Chưa cập nhật"}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link to={`/admin/rooms?maViTri=${viTriDetail.id}`}>
                <Button type="primary">Xem danh sách phòng tại vị trí này</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChiTietViTriPage;