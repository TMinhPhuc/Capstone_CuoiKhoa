import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Form, Input, Spin, message } from "antd";
import useAuthStore from "../zustand/useAuthStore";

const LOGIN_BANNER_URL =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80";

const LoginPage = () => {
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);

  const handleFinish = async (values) => {
    setIsSubmitting(true);
    try {
      const payload = {
        email: values.email?.trim(),
        password: values.password,
      };

      const result = await login(payload);

      if (result.success) {
        messageApi.success(result.message);
        navigate("/", { replace: true });
      } else {
        messageApi.error(result.message);
      }
    } catch (error) {
      messageApi.error("Có lỗi không mong muốn xảy ra. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loading = isSubmitting || isLoading;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {contextHolder}

      <div className="flex-1 flex flex-col md:flex-row">
        <div className="w-full md:w-1/2 h-56 md:h-auto bg-slate-100 overflow-hidden">
          <img
            src={LOGIN_BANNER_URL}
            alt="Hình minh họa đăng nhập"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="w-full md:w-1/2 flex items-center justify-center px-6 sm:px-12 py-12 bg-white">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 uppercase mb-2">
              ĐĂNG NHẬP
            </h1>
            <p className="text-sm text-slate-500 mb-8">
              Nhập thông tin tài khoản của bạn để tiếp tục.
            </p>

            <Spin spinning={loading} description="Đang đăng nhập...">
              <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                autoComplete="off"
                requiredMark={false}
              >
                <Form.Item
                  name="email"
                  label={
                    <span className="text-sm font-medium text-slate-700">
                      Tài khoản
                    </span>
                  }
                  className="mb-6"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Vui lòng nhập tài khoản!",
                    },
                    {
                      type: "email",
                      message: "Tài khoản phải đúng định dạng email!",
                    },
                  ]}
                >
                  <Input
                    variant="borderless"
                    placeholder="example@email.com"
                    size="large"
                    disabled={loading}
                    className="!border-0 !border-b !border-solid !border-slate-300 !rounded-none !px-0 !py-1.5 text-slate-800 hover:!border-slate-500 focus:!border-[#ff5a5f] focus-within:!border-[#ff5a5f]"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={
                    <span className="text-sm font-medium text-slate-700">
                      Mật khẩu
                    </span>
                  }
                  className="mb-8"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập mật khẩu!",
                    },
                    {
                      min: 6,
                      message: "Mật khẩu phải có ít nhất 6 ký tự!",
                    },
                  ]}
                >
                  <Input.Password
                    variant="borderless"
                    placeholder="Nhập mật khẩu"
                    size="large"
                    disabled={loading}
                    className="!border-0 !border-b !border-solid !border-slate-300 !rounded-none !px-0 !py-1.5 text-slate-800 hover:!border-slate-500 focus-within:!border-[#ff5a5f]"
                  />
                </Form.Item>

                <div className="flex items-center gap-3">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="!h-10 !px-6 !rounded-lg !border-0 !bg-[#ff5a5f] hover:!bg-[#e14d52] !text-white !font-medium"
                  >
                    Đăng nhập
                  </Button>

                  <Link to="/register">
                    <Button
                      type="default"
                      disabled={loading}
                      className="!h-10 !px-6 !rounded-lg !border !border-solid !border-slate-300 !bg-white !text-slate-700 hover:!border-slate-500 hover:!text-slate-900 !font-medium"
                    >
                      Đăng ký →
                    </Button>
                  </Link>
                </div>
              </Form>
            </Spin>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;