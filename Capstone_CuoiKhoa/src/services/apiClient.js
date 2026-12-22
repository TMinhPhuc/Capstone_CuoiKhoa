import axios from "axios";

const CYBERSOFT_TOKEN =
  import.meta.env.VITE_TOKEN_CYBERSOFT ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJNTE9wcy9DbG91ZCBDeWJlclNvZnQiLCJIZXRIYW5TdHJpbmciOiIwNC8xMC8yMDM0IiwiSGV0SGFuVGltZSI6IjIwNDM1MzI4MDAwMDAiLCJuYmYiOjE3MTQ3NTkyMDAsImV4cCI6MjA0MzY4NDAwMH0.oBi62xOr5Ikoz8mXXdV2bknwAn-DF1BL00BfmqqsxF0";

const apiClient = axios.create({
  baseURL: "https://airbnbnew.cybersoft.edu.vn/api",
  headers: {
    tokenCybersoft: CYBERSOFT_TOKEN,
  },
});

apiClient.interceptors.request.use((config) => {
  config.headers.tokenCybersoft = CYBERSOFT_TOKEN;
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.token = accessToken;
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export default apiClient;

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
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
      config.headers.token = accessToken;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if ((status === 401 || status === 403) && window.location.pathname !== "/login") {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);