import { useEffect } from "react";
import { Form, Input, InputNumber, Modal } from "antd";

const formatDateForInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const defaultValues = {
  maPhong: undefined,
  maNguoiDung: undefined,
  ngayDen: "",
  ngayDi: "",
  soLuongKhach: 1,
};

const DatPhongFormModal = ({
  open,
  onCancel,
  onSubmit,
  editingDatPhong,
  loading,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (editingDatPhong) {
        form.setFieldsValue({
          ...defaultValues,
          ...editingDatPhong,
          ngayDen: formatDateForInput(editingDatPhong.ngayDen),
          ngayDi: formatDateForInput(editingDatPhong.ngayDi),
        });
      } else {
        form.resetFields();
        form.setFieldsValue(defaultValues);
      }
    }
  }, [open, editingDatPhong, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        id: editingDatPhong ? editingDatPhong.id : 0,
        maPhong: Number(values.maPhong),
        maNguoiDung: Number(values.maNguoiDung),
        ngayDen: new Date(values.ngayDen).toISOString(),
        ngayDi: new Date(values.ngayDi).toISOString(),
        soLuongKhach: Number(values.soLuongKhach),
      };
      await onSubmit(payload);
    } catch {
      return;
    }
  };

  return (
    <Modal
      open={open}
      title={editingDatPhong ? `Cập nhật đặt phòng #${editingDatPhong.id}` : "Thêm đặt phòng mới"}
      onCancel={onCancel}
      onOk={handleOk}
      okText={editingDatPhong ? "Lưu thay đổi" : "Thêm đặt phòng"}
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnClose
    >
      <Form form={form} layout="vertical" className="mt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <Form.Item
            name="maPhong"
            label="Mã phòng"
            rules={[
              { required: true, message: "Vui lòng nhập mã phòng." },
              { type: "number", min: 1, message: "Mã phòng phải lớn hơn 0." },
            ]}
          >
            <InputNumber min={1} className="w-full" placeholder="Nhập mã phòng" />
          </Form.Item>

          <Form.Item
            name="maNguoiDung"
            label="Mã người dùng"
            rules={[
              { required: true, message: "Vui lòng nhập mã người dùng." },
              { type: "number", min: 1, message: "Mã người dùng phải lớn hơn 0." },
            ]}
          >
            <InputNumber min={1} className="w-full" placeholder="Nhập mã người dùng" />
          </Form.Item>

          <Form.Item
            name="ngayDen"
            label="Ngày đến"
            rules={[{ required: true, message: "Vui lòng chọn ngày đến." }]}
          >
            <Input type="date" />
          </Form.Item>

          <Form.Item
            name="ngayDi"
            label="Ngày đi"
            dependencies={["ngayDen"]}
            rules={[
              { required: true, message: "Vui lòng chọn ngày đi." },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const ngayDen = getFieldValue("ngayDen");
                  if (!value || !ngayDen || new Date(value) >= new Date(ngayDen)) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Ngày đi phải lớn hơn hoặc bằng ngày đến.")
                  );
                },
              }),
            ]}
          >
            <Input type="date" />
          </Form.Item>
        </div>

        <Form.Item
          name="soLuongKhach"
          label="Số lượng khách"
          rules={[
            { required: true, message: "Vui lòng nhập số lượng khách." },
            { type: "number", min: 1, message: "Số lượng khách phải lớn hơn 0." },
          ]}
        >
          <InputNumber min={1} className="w-full" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DatPhongFormModal;