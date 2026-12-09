import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRoomDetail } from "../services/roomService";
import { createBooking } from "../services/bookingService";
import { createComment, getCommentsByRoom } from "../services/commentService";
import RoomComments from "../components/RoomComments";

export default function RoomDetailPage() {
  const { roomId } = useParams();
  const [roomInfo, setRoomInfo] = useState(null);
  const [commentList, setCommentList] = useState([]);
  const [commentContent, setCommentContent] = useState("");
  const [bookingForm, setBookingForm] = useState({
    ngayDen: "",
    ngayDi: "",
    soLuongKhach: 1,
  });

  useEffect(() => {
    fetchRoomInfo();
    fetchComments();
  }, [roomId]);

  const fetchRoomInfo = async () => {
    const response = await getRoomDetail(roomId);
    setRoomInfo(response.data.content);
  };

  const fetchComments = async () => {
    const response = await getCommentsByRoom(roomId);
    setCommentList(response.data.content);
  };

  const getCurrentUserId = () => {
    const savedUser = localStorage.getItem("userInfo");
    const parsedUser = savedUser ? JSON.parse(savedUser) : null;
    return parsedUser?.user?.id || 1;
  };

  const handleBookingChange = (event) => {
    const { name, value } = event.target;
    setBookingForm({ ...bookingForm, [name]: value });
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      maPhong: Number(roomId),
      maNguoiDung: getCurrentUserId(),
      ngayDen: bookingForm.ngayDen,
      ngayDi: bookingForm.ngayDi,
      soLuongKhach: Number(bookingForm.soLuongKhach),
    };
    await createBooking(payload);
    alert("Đặt phòng thành công");
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      maPhong: Number(roomId),
      maNguoiDung: getCurrentUserId(),
      ngayBinhLuan: new Date().toISOString(),
      noiDung: commentContent,
      saoBinhLuan: 5,
    };
    await createComment(payload);
    setCommentContent("");
    fetchComments();
  };

  return (
    <div>
      {roomInfo && (
        <div>
          <h2>{roomInfo.tenPhong}</h2>
          <img src={roomInfo.hinhAnh} alt={roomInfo.tenPhong} width={240} />
          <p>{roomInfo.moTa}</p>
          <p>${roomInfo.giaTien}/đêm - {roomInfo.khach} khách</p>
        </div>
      )}

      <form onSubmit={handleBookingSubmit}>
        <h3>Đặt phòng</h3>
        <input name="ngayDen" type="date" onChange={handleBookingChange} required />
        <input name="ngayDi" type="date" onChange={handleBookingChange} required />
        <input name="soLuongKhach" type="number" min={1} onChange={handleBookingChange} required />
        <button type="submit">Đặt phòng</button>
      </form>

      <div>
        <h3>Bình luận</h3>
        <form onSubmit={handleCommentSubmit}>
          <input
            placeholder="Nhập bình luận..."
            value={commentContent}
            onChange={(event) => setCommentContent(event.target.value)}
            required
          />
          <button type="submit">Gửi</button>
        </form>

        {commentList.map((item) => (
          <div key={item.id}>
            <p><strong>{item.tenNguoiBinhLuan || "Người dùng"}:</strong> {item.noiDung}</p>
          </div>
        ))}
      </div>
    </div>
  );
}