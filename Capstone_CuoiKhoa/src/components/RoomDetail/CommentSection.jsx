import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, Empty, Form, Input, Rate, Spin, message } from "antd";
import { StarFilled, UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import useRoomDetailStore from "../../zustand/useRoomDetailStore";

const { TextArea } = Input;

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

const CommentSection = ({ maPhong, averageRating }) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const {
    commentList,
    isLoadingComments,
    isSubmittingComment,
    createComment,
  } = useRoomDetailStore();

  const [visibleCount, setVisibleCount] = useState(4);
  const [expandedComments, setExpandedComments] = useState({});

  const currentUser = getUserFromToken(localStorage.getItem("accessToken"));

  const toggleExpandComment = (commentId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handleSubmitComment = async (values) => {
    const accessToken = localStorage.getItem("accessToken");

    if (!accessToken) {
      message.warning("Vui lòng đăng nhập để gửi bình luận.");
      navigate("/login");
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
      maPhong: Number(maPhong),
      maNguoiBinhLuan: userId,
      ngayBinhLuan: dayjs().toISOString(),
      noiDung: values.noiDung.trim(),
      saoBinhLuan: values.saoBinhLuan || 5,
    };

    const isSuccess = await createComment(payload);
    if (isSuccess) {
      form.resetFields();
    }
  };

  const displayedComments = commentList.slice(0, visibleCount);

  return (
    <section className="mt-10 border-t border-slate-200 pt-8">
      <div className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-900">
        <StarFilled className="text-rose-500" />
        <span>{averageRating}</span>
        <span>·</span>
        <span>{commentList.length} đánh giá</span>
      </div>

      <Spin spinning={isLoadingComments} tip="Đang tải bình luận...">
        {displayedComments.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            {displayedComments.map((item, index) => {
              const key = item?.id || index;
              const content = item?.noiDung || "";
              const isLongText = content.length > 160;
              const isExpanded = !!expandedComments[key];
              const displayContent =
                isLongText && !isExpanded
                  ? `${content.slice(0, 160)}...`
                  : content;

              const formattedDate = item?.ngayBinhLuan
                ? dayjs(item.ngayBinhLuan).isValid()
                  ? dayjs(item.ngayBinhLuan).format("DD/MM/YYYY")
                  : item.ngayBinhLuan
                : "Gần đây";

              return (
                <div key={key} className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <Avatar
                      size={44}
                      src={item?.avatar || undefined}
                      icon={<UserOutlined />}
                      className="shrink-0 bg-slate-300"
                    />
                    <div>
                      <div className="font-semibold text-slate-900">
                        {item?.tenNguoiBinhLuan || "Khách ẩn danh"}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{formattedDate}</span>
                        {item?.saoBinhLuan > 0 && (
                          <Rate
                            disabled
                            value={item.saoBinhLuan}
                            className="text-xs text-rose-500"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {displayContent}
                  </p>

                  {isLongText && (
                    <button
                      type="button"
                      onClick={() => toggleExpandComment(key)}
                      className="cursor-pointer text-sm font-semibold text-slate-900 underline"
                    >
                      {isExpanded ? "Thu gọn" : "Hiển thị thêm >"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Empty
            description="Chưa có bình luận nào cho phòng này. Hãy là người đầu tiên đánh giá!"
            className="my-6"
          />
        )}
      </Spin>

      {commentList.length > visibleCount && (
        <div className="mt-6">
          <Button
            size="large"
            className="rounded-lg border-slate-800 font-semibold text-slate-900"
            onClick={() => setVisibleCount((prev) => prev + 6)}
          >
            Hiển thị thêm bình luận ({commentList.length - visibleCount} còn lại)
          </Button>
        </div>
      )}

      <div className="mt-10 border-t border-slate-200 pt-8">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Thêm bình luận của bạn
        </h3>

        <div className="flex items-start gap-4">
          <Avatar
            size={44}
            src={currentUser?.avatar || undefined}
            icon={<UserOutlined />}
            className="mt-1 shrink-0 bg-slate-800"
          />

          <Form
            form={form}
            layout="vertical"
            initialValues={{ saoBinhLuan: 5 }}
            onFinish={handleSubmitComment}
            className="w-full max-w-2xl"
          >
            <Form.Item
              name="saoBinhLuan"
              label="Đánh giá mức độ hài lòng"
              className="mb-3"
              rules={[
                { required: true, message: "Vui lòng chọn số sao đánh giá." },
              ]}
            >
              <Rate className="text-rose-500" />
            </Form.Item>

            <Form.Item
              name="noiDung"
              rules={[
                { required: true, message: "Vui lòng nhập nội dung bình luận." },
                {
                  whitespace: true,
                  message: "Nội dung bình luận không được chỉ chứa khoảng trắng.",
                },
                {
                  min: 5,
                  message: "Bình luận cần tối thiểu 5 ký tự.",
                },
              ]}
            >
              <TextArea
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn về chỗ ở này..."
                className="rounded-xl"
              />
            </Form.Item>

            <Form.Item className="mb-0">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={isSubmittingComment}
                className="rounded-lg bg-blue-600 px-6 font-medium hover:!bg-blue-700"
              >
                Gửi bình luận
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </section>
  );
};

export default CommentSection;