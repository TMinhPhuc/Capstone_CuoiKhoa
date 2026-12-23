import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Avatar,
  Breadcrumb,
  Button,
  Divider,
  Empty,
  Image,
  Modal,
  Spin,
  message,
} from "antd";
import {
  CalendarOutlined,
  CarOutlined,
  CheckCircleOutlined,
  DesktopOutlined,
  EnvironmentOutlined,
  FireOutlined,
  HeartFilled,
  HeartOutlined,
  HomeOutlined,
  SafetyCertificateOutlined,
  ShareAltOutlined,
  StarFilled,
  TrophyOutlined,
  UserOutlined,
  WifiOutlined,
} from "@ant-design/icons";
import useRoomDetailStore from "../zustand/useRoomDetailStore";
import BookingCard from "../components/RoomDetail/BookingCard";
import CommentSection from "../components/RoomDetail/CommentSection";

const RoomDetailPage = () => {
  const { id } = useParams();
  const {
    roomDetail,
    commentList,
    isLoadingRoom,
    getRoomDetail,
    getBookedListByRoom,
    getCommentsByRoom,
    resetRoomDetail,
  } = useRoomDetailStore();

  const [isSaved, setIsSaved] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [isAmenityModalOpen, setIsAmenityModalOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    const loadRoomData = async () => {
      if (!isMounted) return;
      await Promise.all([
        getRoomDetail(id),
        getBookedListByRoom(id),
        getCommentsByRoom(id),
      ]);
    };

    loadRoomData();

    return () => {
      isMounted = false;
      resetRoomDetail();
    };
  }, [
    id,
    getRoomDetail,
    getBookedListByRoom,
    getCommentsByRoom,
    resetRoomDetail,
  ]);

  const ratedComments = commentList.filter((item) => item?.saoBinhLuan > 0);
  const averageRating =
    ratedComments.length > 0
      ? (
          ratedComments.reduce((sum, item) => sum + item.saoBinhLuan, 0) /
          ratedComments.length
        ).toFixed(2)
      : "4.83";

  const amenityItems = [
    { key: "bep", label: "Bếp", available: roomDetail?.bep, icon: <FireOutlined /> },
    {
      key: "tivi",
      label: "TV với truyền hình cáp tiêu chuẩn",
      available: roomDetail?.tivi,
      icon: <DesktopOutlined />,
    },
    {
      key: "dieuHoa",
      label: "Điều hòa nhiệt độ",
      available: roomDetail?.dieuHoa,
      icon: <CheckCircleOutlined />,
    },
    {
      key: "wifi",
      label: "Wifi tốc độ cao",
      available: roomDetail?.wifi,
      icon: <WifiOutlined />,
    },
    {
      key: "doXe",
      label: "Bãi đỗ xe miễn phí tại nơi ở",
      available: roomDetail?.doXe,
      icon: <CarOutlined />,
    },
    {
      key: "mayGiat",
      label: "Máy giặt",
      available: roomDetail?.mayGiat,
      icon: <CheckCircleOutlined />,
    },
    {
      key: "banLa",
      label: "Bàn là",
      available: roomDetail?.banLa,
      icon: <CheckCircleOutlined />,
    },
    {
      key: "hoBoi",
      label: "Hồ bơi",
      available: roomDetail?.hoBoi,
      icon: <CheckCircleOutlined />,
    },
    {
      key: "banUi",
      label: "Bàn ủi",
      available: roomDetail?.banUi,
      icon: <CheckCircleOutlined />,
    },
  ];

  const availableAmenities = amenityItems.filter((item) => item.available);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success("Đã sao chép liên kết phòng thuê!");
    } catch {
      message.info("Không thể tự động sao chép, vui lòng sao chép trên thanh địa chỉ.");
    }
  };

  if (isLoadingRoom) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Spin size="large" />
        <span className="text-sm text-slate-500">
          Đang tải thông tin phòng thuê...
        </span>
      </div>
    );
  }

  if (!roomDetail) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <Empty description="Không tìm thấy thông tin phòng thuê này." />
        <Link to="/" className="mt-4 inline-block">
          <Button type="primary" className="bg-rose-500 hover:!bg-rose-600">
            Quay về trang chủ
          </Button>
        </Link>
      </div>
    );
  }

  const descriptionText =
    roomDetail?.moTa ||
    "Không gian nghỉ dưỡng thoáng mát, đầy đủ tiện nghi cơ bản, phù hợp cho kỳ nghỉ gia đình hoặc chuyến công tác dài ngày.";
  const isLongDesc = descriptionText.length > 260;
  const displayedDesc =
    isLongDesc && !isDescExpanded
      ? `${descriptionText.slice(0, 260)}...`
      : descriptionText;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: "Chi tiết phòng thuê" },
          { title: roomDetail?.tenPhong || `Phòng #${id}` },
        ]}
      />

      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {roomDetail?.tenPhong || "Phòng thuê nghỉ dưỡng cao cấp"}
        </h1>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2 text-slate-700">
            <span className="flex items-center gap-1 font-semibold text-slate-900">
              <StarFilled className="text-rose-500" />
              {averageRating}
            </span>
            <span className="underline">({commentList.length} đánh giá)</span>
            <span>·</span>
            <span className="flex items-center gap-1 font-medium">
              <TrophyOutlined className="text-rose-500" />
              Chủ nhà siêu cấp
            </span>
            <span>·</span>
            <span className="flex items-center gap-1 underline">
              <EnvironmentOutlined />
              Việt Nam (Mã vị trí: {roomDetail?.maViTri ?? "Đang cập nhật"})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="text"
              icon={<ShareAltOutlined />}
              onClick={handleShare}
              className="font-medium underline"
            >
              Chia sẻ
            </Button>
            <Button
              type="text"
              icon={
                isSaved ? (
                  <HeartFilled className="text-rose-500" />
                ) : (
                  <HeartOutlined />
                )
              }
              onClick={() => {
                setIsSaved((prev) => !prev);
                message.success(
                  !isSaved ? "Đã lưu vào danh sách yêu thích" : "Đã bỏ lưu phòng"
                );
              }}
              className="font-medium underline"
            >
              {isSaved ? "Đã lưu" : "Lưu"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl bg-slate-100 shadow-sm">
        <Image
          src={roomDetail?.hinhAnh}
          alt={roomDetail?.tenPhong || "Hình ảnh phòng thuê"}
          width="100%"
          className="max-h-[480px] w-full object-cover"
          fallback="https://placehold.co/1200x500?text=Khong+co+hinh+anh+phong"
        />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Toàn bộ căn hộ. Chủ nhà Phong
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {roomDetail?.khach ?? 1} khách · {roomDetail?.phongNgu ?? 1} phòng ngủ ·{" "}
                {roomDetail?.giuong ?? 1} giường · {roomDetail?.phongTam ?? 1} phòng tắm
              </p>
            </div>
            <Avatar
              size={52}
              icon={<UserOutlined />}
              className="shrink-0 bg-rose-500"
            />
          </div>

          <Divider />

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <HomeOutlined className="mt-1 text-xl text-slate-800" />
              <div>
                <div className="font-semibold text-slate-900">Toàn bộ nhà</div>
                <div className="text-sm text-slate-500">
                  Bạn sẽ có chung cư cao cấp cho riêng mình.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <SafetyCertificateOutlined className="mt-1 text-xl text-slate-800" />
              <div>
                <div className="font-semibold text-slate-900">
                  Vệ sinh tăng cường
                </div>
                <div className="text-sm text-slate-500">
                  Chủ nhà cam kết thực hiện quy trình vệ sinh tăng cường 5 bước.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <TrophyOutlined className="mt-1 text-xl text-slate-800" />
              <div>
                <div className="font-semibold text-slate-900">
                  Chủ nhà siêu cấp
                </div>
                <div className="text-sm text-slate-500">
                  Chủ nhà giàu kinh nghiệm, được đánh giá cao và luôn hỗ trợ tận tình.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <CalendarOutlined className="mt-1 text-xl text-slate-800" />
              <div>
                <div className="font-semibold text-slate-900">
                  Miễn phí hủy trong 48 giờ
                </div>
                <div className="text-sm text-slate-500">
                  Hoàn tiền đầy đủ nếu bạn thay đổi kế hoạch sớm.
                </div>
              </div>
            </div>
          </div>

          <Divider />

          <div>
            <h3 className="mb-3 text-lg font-bold text-slate-900">
              Giới thiệu về chỗ ở này
            </h3>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
              {displayedDesc}
            </p>
            {isLongDesc && (
              <button
                type="button"
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="mt-2 cursor-pointer text-sm font-semibold text-slate-900 underline"
              >
                {isDescExpanded ? "Thu gọn" : "Hiển thị thêm >"}
              </button>
            )}
          </div>

          <Divider />

          <div>
            <h3 className="mb-4 text-xl font-bold text-slate-900">Tiện nghi</h3>

            {availableAmenities.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {availableAmenities.slice(0, 6).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 text-slate-700"
                  >
                    <span className="text-lg text-slate-800">{item.icon}</span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Thông tin tiện nghi đang được cập nhật.
              </p>
            )}

            <Button
              size="large"
              className="mt-6 rounded-lg border-slate-800 font-semibold text-slate-900"
              onClick={() => setIsAmenityModalOpen(true)}
            >
              Hiển thị tất cả {amenityItems.length} tiện nghi
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <BookingCard
            roomDetail={roomDetail}
            averageRating={averageRating}
            totalReviews={commentList.length}
          />
        </div>
      </div>

      <CommentSection maPhong={id} averageRating={averageRating} />

      <Modal
        title="Tất cả tiện nghi tại nơi ở"
        open={isAmenityModalOpen}
        onCancel={() => setIsAmenityModalOpen(false)}
        footer={null}
      >
        <div className="mt-4 divide-y divide-slate-100">
          {amenityItems.map((item) => (
            <div
              key={item.key}
              className={`flex items-center justify-between py-3 ${
                item.available ? "text-slate-800" : "text-slate-400 line-through"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              <span className="text-xs">
                {item.available ? "Có sẵn" : "Không có"}
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default RoomDetailPage;