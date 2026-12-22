import { useEffect } from "react";
import { Form, Input, Modal } from "antd";

const defaultValues = {
  tenViTri: "",
  tinhThanh: "",
  quocGia: "",
  hinhAnh: "",
};

const ViTriFormModal = ({ open, onCancel, onSubmit, editingViTri, loading }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (editingViTri) {
        form.setFieldsValue({ ...defaultValues, ...editingViTri });
      } else {
        form.resetFields();
        form.setFieldsValue(defaultValues);
      }
    }
  }, [open, editingViTri, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = editingViTri ? { ...editingViTri, ...values } : { id: 0, ...values };
      await onSubmit(payload);
    } catch {
      return;
    }
  };

  return (
    <Modal
      open={open}
      title={editingViTri ? "Cập nhật thông tin vị trí" : "Thêm vị trí mới"}
      onCancel={onCancel}
      onOk={handleOk}
      okText={editingViTri ? "Lưu thay đổi" : "Thêm vị trí"}
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnClose
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="tenViTri"
          label="Tên vị trí"
          rules={[
            { required: true, message: "Vui lòng nhập tên vị trí." },
            { min: 2, message: "Tên vị trí cần ít nhất 2 ký tự." },
          ]}
        >
          <Input placeholder="Ví dụ: Quận 1, Bãi Sau..." />
        </Form.Item>

        <Form.Item
          name="tinhThanh"
          label="Tỉnh / Thành phố"
          rules={[{ required: true, message: "Vui lòng nhập tỉnh hoặc thành phố." }]}
        >
          <Input placeholder="Ví dụ: Hồ Chí Minh, Đà Nẵng..." />
        </Form.Item>

        <Form.Item
          name="quocGia"
          label="Quốc gia"
          rules={[{ required: true, message: "Vui lòng nhập quốc gia." }]}
        >
          <Input placeholder="Ví dụ: Việt Nam" />
        </Form.Item>

        <Form.Item name="hinhAnh" label="Đường dẫn hình ảnh">
          <Input placeholder="https://..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ViTriFormModal;