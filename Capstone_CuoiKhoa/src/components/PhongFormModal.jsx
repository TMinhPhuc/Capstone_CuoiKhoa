import { useEffect } from "react";
import { Form, Input, InputNumber, Modal, Select, Switch } from "antd";

const defaultValues = {
  tenPhong: "",
  khach: 1,
  phongNgu: 1,
  giuong: 1,
  phongTam: 1,
  moTa: "",
  giaTien: 0,
  maViTri: undefined,
  hinhAnh: "",
  mayGiat: false,
  banLa: false,
  tivi: false,
  dieuHoa: false,
  wifi: false,
  bep: false,
  doXe: false,
  hoBoi: false,
  banUi: false,
};

const amenityFields = [
  { name: "wifi", label: "Wi-Fi" },
  { name: "dieuHoa", label: "Điều hòa" },
  { name: "tivi", label: "Tivi" },
  { name: "mayGiat", label: "Máy giặt" },
  { name: "bep", label: "Bếp" },
  { name: "doXe", label: "Đỗ xe" },
  { name: "hoBoi", label: "Hồ bơi" },
  { name: "banLa", label: "Bàn là" },
  { name: "banUi", label: "Bàn ủi" },
];

const PhongFormModal = ({
  open,
  onCancel,
  onSubmit,
  editingPhong,
  viTriList,
  loading,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (editingPhong) {
        form.setFieldsValue({ ...defaultValues, ...editingPhong });
      } else {
        form.resetFields();
        form.setFieldsValue(defaultValues);
      }
    }
  }, [open, editingPhong, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const payload = editingPhong ? { ...editingPhong, ...values } : { id: 0, ...values };
      await onSubmit(payload);
    } catch {
      return;
    }
  };

  return (
    <Modal
      open={open}
      title={editingPhong ? "Cập nhật thông tin phòng" : "Thêm phòng mới"}
      onCancel={onCancel}
      onOk={handleOk}
      okText={editingPhong ? "Lưu thay đổi" : "Thêm phòng"}
      cancelText="Hủy"
      confirmLoading={loading}
      width={720}
      destroyOnClose
    >
      <Form form={form} layout="vertical" className="mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="tenPhong"
            label="Tên phòng"
            rules={[
              { required: true, message: "Vui lòng nhập tên phòng." },
              { min: 2, message: "Tên phòng cần ít nhất 2 ký tự." },
            ]}
          >
            <Input placeholder="Nhập tên phòng" />
          </Form.Item>

          <Form.Item
            name="maViTri"
            label="Vị trí"
            rules={[{ required: true, message: "Vui lòng chọn vị trí." }]}
          >
            <Select
              placeholder="Chọn vị trí"
              showSearch
              optionFilterProp="label"
              options={viTriList.map((vt) => ({
                value: vt.id,
                label: `${vt.tenViTri}${vt.tinhThanh ? ` - ${vt.tinhThanh}` : ""}`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="khach"
            label="Số khách tối đa"
            rules={[
              { required: true, message: "Vui lòng nhập số khách tối đa." },
              { type: "number", min: 1, message: "Số khách tối đa phải lớn hơn 0." },
            ]}
          >
            <InputNumber min={1} className="w-full" />
          </Form.Item>

          <Form.Item
            name="giaTien"
            label="Giá tiền (USD/đêm)"
            rules={[
              { required: true, message: "Vui lòng nhập giá tiền." },
              { type: "number", min: 0, message: "Giá tiền không được âm." },
            ]}
          >
            <InputNumber min={0} className="w-full" />
          </Form.Item>

          <Form.Item
            name="phongNgu"
            label="Số phòng ngủ"
            rules={[{ required: true, message: "Vui lòng nhập số phòng ngủ." }]}
          >
            <InputNumber min={0} className="w-full" />
          </Form.Item>

          <Form.Item
            name="giuong"
            label="Số giường"
            rules={[{ required: true, message: "Vui lòng nhập số giường." }]}
          >
            <InputNumber min={0} className="w-full" />
          </Form.Item>

          <Form.Item
            name="phongTam"
            label="Số phòng tắm"
            rules={[{ required: true, message: "Vui lòng nhập số phòng tắm." }]}
          >
            <InputNumber min={0} className="w-full" />
          </Form.Item>

          <Form.Item name="hinhAnh" label="Đường dẫn hình ảnh">
            <Input placeholder="https://..." />
          </Form.Item>
        </div>

        <Form.Item
          name="moTa"
          label="Mô tả"
          rules={[{ required: true, message: "Vui lòng nhập mô tả phòng." }]}
        >
          <Input.TextArea rows={3} placeholder="Nhập mô tả chi tiết về phòng" />
        </Form.Item>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100">
          {amenityFields.map((item) => (
            <Form.Item
              key={item.name}
              name={item.name}
              label={item.label}
              valuePropName="checked"
              className="mb-2"
            >
              <Switch size="small" />
            </Form.Item>
          ))}
        </div>
      </Form>
    </Modal>
  );
};

export default PhongFormModal;