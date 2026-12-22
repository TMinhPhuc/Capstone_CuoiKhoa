import { useEffect } from "react";
import { Modal, Form, Input, Select, Button } from "antd";

const normalizeDateForInput = (rawDate) => {
  if (!rawDate) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
    return rawDate.slice(0, 10);
  }
  const parts = rawDate.split("/");
  if (parts.length === 3) {
    const [day, month, year] = parts;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  return "";
};

const EditProfileModal = ({
  open,
  onClose,
  userInfo,
  isSubmitting,
  onSubmit,
}) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && userInfo) {
      form.setFieldsValue({
        name: userInfo?.name || "",
        email: userInfo?.email || "",
        phone: userInfo?.phone || "",
        birthday: normalizeDateForInput(userInfo?.birthday),
        gender: typeof userInfo?.gender === "boolean" ? userInfo.gender : true,
      });
    }
  }, [open, userInfo, form]);

  const handleFinish = async (values) => {
    const payload = {
      id: userInfo?.id,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      birthday: values.birthday,
      gender: values.gender,
      role: userInfo?.role || "USER",
    };
    await onSubmit(payload);
  };

  return (
    <Modal
      title="Chỉnh sửa hồ sơ cá nhân"
      open={open}
      onCancel={onClose}
      footer={null}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        className="mt-4"
      >
        <Form.Item
          label="Họ và tên"
          name="name"
          rules={[
            { required: true, message: "Vui lòng nhập họ và tên." },
            { min: 2, message: "Họ và tên cần ít nhất 2 ký tự." },
          ]}
        >
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item
          label="Địa chỉ email"
          name="email"
          rules={[
            { required: true, message: "Vui lòng nhập email." },
            { type: "email", message: "Địa chỉ email không đúng định dạng." },
          ]}
        >
          <Input placeholder="example@email.com" />
        </Form.Item>

        <Form.Item
          label="Số điện thoại"
          name="phone"
          rules={[
            { required: true, message: "Vui lòng nhập số điện thoại." },
            {
              pattern: /^[0-9]{9,11}$/,
              message: "Số điện thoại phải gồm từ 9 đến 11 chữ số.",
            },
          ]}
        >
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Form.Item
            label="Ngày sinh"
            name="birthday"
            rules={[{ required: true, message: "Vui lòng chọn ngày sinh." }]}
          >
            <Input type="date" />
          </Form.Item>

          <Form.Item
            label="Giới tính"
            name="gender"
            rules={[{ required: true, message: "Vui lòng chọn giới tính." }]}
          >
            <Select
              options={[
                { value: true, label: "Nam" },
                { value: false, label: "Nữ" },
              ]}
            />
          </Form.Item>
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <Button onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting}
            className="bg-[#FF385C] hover:!bg-[#E31C5F]"
          >
            Lưu thay đổi
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default EditProfileModal;