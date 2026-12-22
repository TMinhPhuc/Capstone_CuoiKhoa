import { useEffect, useState } from "react";
import { Image, Modal, message } from "antd";

const UploadHinhPhongModal = ({ open, phong, onCancel, onUpload, loading }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setPreviewUrl("");
    }
  }, [open]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      message.error("Vui lòng chọn tệp hình ảnh hợp lệ.");
      return;
    }
    setSelectedFile(file);
  };

  const handleOk = async () => {
    if (!selectedFile) {
      message.warning("Vui lòng chọn hình ảnh cần tải lên.");
      return;
    }
    const formData = new FormData();
    formData.append("formFile", selectedFile);
    await onUpload(phong?.id, formData);
  };

  return (
    <Modal
      open={open}
      title={`Cập nhật hình ảnh phòng #${phong?.id ?? ""}`}
      onCancel={onCancel}
      onOk={handleOk}
      okText="Tải ảnh lên"
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnClose
    >
      <div className="flex flex-col gap-4 py-2">
        <div className="text-sm text-slate-600">
          Phòng đang chọn: <span className="font-semibold text-slate-800">{phong?.tenPhong}</span>
        </div>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
        />

        {(previewUrl || phong?.hinhAnh) && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-slate-500">
              {previewUrl ? "Ảnh xem trước:" : "Ảnh hiện tại:"}
            </span>
            <Image
              src={previewUrl || phong?.hinhAnh}
              alt={phong?.tenPhong || "Hình ảnh phòng"}
              width={240}
              className="rounded-lg object-cover border border-slate-200"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default UploadHinhPhongModal;