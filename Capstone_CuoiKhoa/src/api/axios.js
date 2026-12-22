import axios from "axios";

const TOKEN_CYBERSOFT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJNTE9wcy9DbG91ZCBDeWJlclNvZnQiLCJIZXRIYW5TdHJpbmciOiIwNC8xMC8yMDM0IiwiSGV0SGFuVGltZSI6IjIwNDM1MzI4MDAwMDAiLCJuYmYiOjE3MTQ3NTkyMDAsImV4cCI6MjA0MzY4NDAwMH0.oBi62xOr5Ikoz8mXXdV2bknwAn-DF1BL00BfmqqsxF0";

const PUBLIC_AUTH_URLS = ["/auth/signin", "/auth/signup"];

const axiosClient = axios.create({
  baseURL: "https://airbnbnew.cybersoft.edu.vn/api",
  headers: {
    accept: "application/json",
    "Content-Type": "application/json",
    tokenCybersoft: TOKEN_CYBERSOFT,
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const isPublicAuth = PUBLIC_AUTH_URLS.some((url) =>
      config.url?.includes(url)
    );

    if (!isPublicAuth) {
      const accessToken = localStorage.getItem("accessToken");
      if (accessToken) {
        config.headers.token = accessToken;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (
      (status === 401 || status === 403) &&
      window.location.pathname !== "/login"
    ) {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default axiosClient;