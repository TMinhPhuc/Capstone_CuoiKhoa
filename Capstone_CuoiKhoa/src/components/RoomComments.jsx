import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { createComment, getCommentsByRoom } from "../services/commentService";
import { userLocalStorage } from "../services/localService";

export default function RoomComments({ roomId, onRequireLogin }) {
  const [commentList, setCommentList] = useState([]);
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);

  useEffect(() => {
    loadComments();
  }, [roomId]);

  const loadComments = async () => {
    const data = await getCommentsByRoom(roomId);
    setCommentList(data);
  };

  const handleSubmitComment = async (event) => {
    event.preventDefault();
    const currentUser = userLocalStorage.get();
    if (!currentUser) {
      onRequireLogin?.();
      return;
    }

    if (!content.trim()) {
      return;
    }

    try {
      await createComment({
        id: 0,
        maPhong: Number(roomId),
        maNguoiBinhLuan: currentUser.id,
        ngayBinhLuan: new Date().toISOString(),
        noiDung: content.trim(),
        saoBinhLuan: Number(rating),
      });
      setContent("");
      setRating(5);
      loadComments();
    } catch {
      alert("Gửi bình luận thất bại, kiểm tra lại đăng nhập hoặc token");
    }
  };

  return (
    <section className="pt-8 border-t border-slate-200 space-y-6">
      <h3 className="text-lg font-bold text-slate-800">
        Đánh giá & Bình luận ({commentList.length})
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {commentList.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={
                    item.avatar ||
                    "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                  }
                  alt={item.tenNguoiBinhLuan}
                  className="w-10 h-10 rounded-full object-cover bg-slate-200"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.tenNguoiBinhLuan || "Người dùng"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {item.ngayBinhLuan?.slice(0, 10)}
                  </p>
                </div>
              </div>

              <span className="text-xs font-semibold text-amber-500 flex items-center gap-1">
                <FontAwesomeIcon icon={faStar} />
                {item.saoBinhLuan || 5}
              </span>
            </div>

            <p className="text-sm text-slate-600">{item.noiDung}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmitComment} className="space-y-3 max-w-2xl">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium text-slate-700">Đánh giá:</span>
          <select
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white outline-none"
          >
            {[5, 4, 3, 2, 1].map((star) => (
              <option key={star} value={star}>
                {star} sao
              </option>
            ))}
          </select>
        </div>

        <textarea
          rows={3}
          placeholder="Chia sẻ trải nghiệm của bạn về chỗ ở này..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="w-full p-3.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-rose-400"
        />

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition"
        >
          Gửi bình luận
        </button>
      </form>
    </section>
  );
}