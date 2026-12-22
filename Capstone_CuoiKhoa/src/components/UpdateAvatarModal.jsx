import { useEffect, useState } from "react";
import { Modal, Button, message } from "antd";

const UpdateAvatarModal = ({
  open,
  onClose,
  currentAvatar,
  isSubmitting,
  onSubmit,
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleClose = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    onClose();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      message.error("Vui lòng chọn tệp hình ảnh hợp lệ.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("Dung lượng ảnh không được vượt quá 5MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      message.warning("Vui lòng chọn ảnh trước khi cập nhật.");
      return;
    }

    const formData = new FormData();
    formData.append("formFile", selectedFile);
    const success = await onSubmit(formData);
    if (success) {
      handleClose();
    }
  };

  const displayImage = previewUrl || currentAvatar;

  return (
    <Modal
      title="Cập nhật ảnh đại diện"
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
    >
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
          {displayImage ? (
            <img
              src={displayImage}
              alt="Xem trước ảnh đại diện"
              className="h-full w-full object-cover"
            />
          ) : (
            <svg viewBox="0 0 24 24" className="h-16 w-16 fill-slate-400">
              <path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" />
            </svg>
          )}
        </div>

        <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
          Chọn ảnh từ máy tính
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {selectedFile && (
          <p className="max-w-full truncate text-xs text-slate-500">
            Đã chọn: {selectedFile.name}
          </p>
        )}

        <div className="mt-2 flex w-full justify-end gap-2">
          <Button onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="primary"
            loading={isSubmitting}
            onClick={handleUpload}
            className="bg-[#FF385C] hover:!bg-[#E31C5F]"
          >
            Cập nhật ảnh
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default UpdateAvatarModal;