import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Empty, Spin, message } from "antd";
import useUserProfileStore from "../zustand/useUserProfileStore";
import Header from "../components/Header";
import EditProfileModal from "../components/EditProfileModal";
import UpdateAvatarModal from "../components/UpdateAvatarModal";
import BookedRoomCard from "../components/BookedRoomCard";

const getUserIdFromToken = (token) => {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const decoded = atob(padded);
    const jsonPayload = decodeURIComponent(
      decoded
        .split("")
        .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    return (
      payload?.id ||
      payload?.Id ||
      payload?.userId ||
      payload?.sub ||
      payload?.[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
      ] ||
      null
    );
  } catch {
    return null;
  }
};

const formatBirthday = (birthday) => {
  if (!birthday) return "Chưa cập nhật";
  const parsed = new Date(birthday);
  if (Number.isNaN(parsed.getTime())) return birthday;
  return parsed.toLocaleDateString("vi-VN");
};

const UserProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    userInfo,
    bookedRooms,
    isLoadingProfile,
    isLoadingBookings,
    isUpdating,
    getUserProfile,
    updateUserProfile,
    uploadUserAvatar,
    getBookedRooms,
  } = useUserProfileStore();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const accessToken = localStorage.getItem("accessToken");
  const activeUserId = id || getUserIdFromToken(accessToken);

  useEffect(() => {
    let isCancelled = false;

    if (!accessToken) {
      message.warning("Vui lòng đăng nhập để xem trang cá nhân.");
      navigate("/login");
      return undefined;
    }

    if (!activeUserId) {
      message.error("Không xác định được mã người dùng từ accessToken.");
      return undefined;
    }

    const fetchData = async () => {
      const [profileResult, bookingResult] = await Promise.all([
        getUserProfile(activeUserId),
        getBookedRooms(activeUserId),
      ]);

      if (isCancelled) return;

      if (!profileResult.success) {
        message.error(profileResult.message);
      }
      if (!bookingResult.success) {
        message.error(bookingResult.message);
      }
    };

    fetchData();

    return () => {
      isCancelled = true;
    };
  }, [accessToken, activeUserId, getUserProfile, getBookedRooms, navigate]);

  const handleUpdateProfile = async (payload) => {
    if (!activeUserId) return;
    const result = await updateUserProfile(activeUserId, payload);
    if (result.success) {
      message.success("Cập nhật hồ sơ thành công.");
      setIsEditModalOpen(false);
    } else {
      message.error(result.message);
    }
  };

  const handleUpdateAvatar = async (formData) => {
    if (!activeUserId) return false;
    const result = await uploadUserAvatar(activeUserId, formData);
    if (result.success) {
      message.success("Cập nhật ảnh đại diện thành công.");
      return true;
    }
    message.error(result.message);
    return false;
  };

  const handleVerifyBadge = () => {
    message.info("Chức năng xác minh danh tính đang được phát triển.");
  };

  const displayName = userInfo?.name || "Người dùng";

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <Header userInfo={userInfo} notificationCount={1} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Spin spinning={isLoadingProfile} tip="Đang tải thông tin cá nhân...">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center">
                  <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-slate-200">
                    {userInfo?.avatar ? (
                      <img
                        src={userInfo.avatar}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-20 w-20 fill-slate-500"
                      >
                        <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" />
                      </svg>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="mt-3 text-sm font-medium text-slate-800 underline underline-offset-4 transition hover:text-[#FF385C]"
                  >
                    Cập nhật ảnh
                  </button>
                </div>

                <div className="mt-8">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 fill-none stroke-slate-800"
                    strokeWidth="1.6"
                  >
                    <path
                      d="M12 3l7 3v5c0 4.97-3.05 9.15-7 10-3.95-.85-7-5.03-7-10V6l7-3z"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9 12l2 2 4-4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <h2 className="mt-3 text-lg font-semibold text-slate-900">
                    Xác minh danh tính
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Xác thực danh tính của bạn với huy hiệu xác minh danh tính.
                  </p>

                  <Button
                    onClick={handleVerifyBadge}
                    className="mt-4 h-10 rounded-lg border-slate-800 px-5 font-medium text-slate-900 hover:!border-[#FF385C] hover:!text-[#FF385C]"
                  >
                    Nhận huy hiệu
                  </Button>
                </div>

                <div className="my-6 border-t border-slate-200" />

                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {displayName} đã xác nhận
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    <li className="flex items-center gap-2.5">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 shrink-0 fill-none stroke-slate-800"
                        strokeWidth="2.2"
                      >
                        <path
                          d="M5 13l4 4L19 7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Địa chỉ email</span>
                    </li>
                    {userInfo?.phone && (
                      <li className="flex items-center gap-2.5">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0 fill-none stroke-slate-800"
                          strokeWidth="2.2"
                        >
                          <path
                            d="M5 13l4 4L19 7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>Số điện thoại</span>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </aside>

            <section className="lg:col-span-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  Xin chào, tôi là {displayName}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Bắt đầu tham gia vào 2021
                </p>

                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="mt-3 text-sm font-medium text-slate-900 underline underline-offset-4 transition hover:text-[#FF385C]"
                >
                  Chỉnh sửa hồ sơ
                </button>

                <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Email: </span>
                    <span className="font-medium text-slate-800">
                      {userInfo?.email || "Chưa cập nhật"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Số điện thoại: </span>
                    <span className="font-medium text-slate-800">
                      {userInfo?.phone || "Chưa cập nhật"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Ngày sinh: </span>
                    <span className="font-medium text-slate-800">
                      {formatBirthday(userInfo?.birthday)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Giới tính: </span>
                    <span className="font-medium text-slate-800">
                      {typeof userInfo?.gender === "boolean"
                        ? userInfo.gender
                          ? "Nam"
                          : "Nữ"
                        : "Chưa cập nhật"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h2 className="mb-2 text-2xl font-bold text-slate-900">
                  Phòng đã thuê
                </h2>

                <Spin
                  spinning={isLoadingBookings}
                  tip="Đang tải danh sách phòng đã thuê..."
                >
                  {bookedRooms.length > 0 ? (
                    <div>
                      {bookedRooms.map((booking) => (
                        <BookedRoomCard
                          key={
                            booking.id || `${booking.maPhong}-${booking.ngayDen}`
                          }
                          booking={booking}
                        />
                      ))}
                    </div>
                  ) : (
                    !isLoadingBookings && (
                      <div className="rounded-xl border border-dashed border-slate-200 py-12">
                        <Empty description="Bạn chưa thuê phòng nào." />
                      </div>
                    )
                  )}
                </Spin>
              </div>
            </section>
          </div>
        </Spin>
      </main>

      <EditProfileModal
        open={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        userInfo={userInfo}
        isSubmitting={isUpdating}
        onSubmit={handleUpdateProfile}
      />

      <UpdateAvatarModal
        open={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatar={userInfo?.avatar}
        isSubmitting={isUpdating}
        onSubmit={handleUpdateAvatar}
      />
    </div>
  );
};

export default UserProfilePage;