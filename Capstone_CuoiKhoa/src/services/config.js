import axios from "axios";
import { userAdminLocalStorage, userLocalStorage } from "./localService";

const CYBERSOFT_TOKEN =
  import.meta.env.VITE_TOKEN_CYBERSOFT ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJNTE9wcy9DbG91ZCBDeWJlclNvZnQiLCJIZXRIYW5TdHJpbmciOiIwNC8xMC8yMDM0IiwiSGV0SGFuVGltZSI6IjIwNDM1MzI4MDAwMDAiLCJuYmYiOjE3MTQ3NTkyMDAsImV4cCI6MjA0MzY4NDAwMH0.oBi62xOr5Ikoz8mXXdV2bknwAn-DF1BL00BfmqqsxF0";

export const TOKEN_CYBER = CYBERSOFT_TOKEN;
export const BASE_URL = "https://airbnbnew.cybersoft.edu.vn/api";

const attachUserHeaders = (config) => {
  const userInfo = userLocalStorage.get();
  const token = userInfo?.token || localStorage.getItem("accessToken") || "";

  config.headers.tokenCybersoft = TOKEN_CYBER;
  if (token) {
    config.headers.token = token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

const attachAdminHeaders = (config) => {
  const adminInfo = userAdminLocalStorage.get() || userLocalStorage.get();
  const tokenAdmin = adminInfo?.token || localStorage.getItem("accessToken") || "";

  config.headers.tokenCybersoft = TOKEN_CYBER;
  if (tokenAdmin) {
    config.headers.token = tokenAdmin;
  }
  return config;
};

export const https = axios.create({
  baseURL: BASE_URL,
  headers: { tokenCybersoft: TOKEN_CYBER },
});

export const httpsNoLoading = axios.create({
  baseURL: BASE_URL,
  headers: { tokenCybersoft: TOKEN_CYBER },
});

export const httpsAdmin = axios.create({
  baseURL: BASE_URL,
  headers: { tokenCybersoft: TOKEN_CYBER },
});

https.interceptors.request.use(attachUserHeaders);
httpsNoLoading.interceptors.request.use(attachUserHeaders);
httpsAdmin.interceptors.request.use(attachAdminHeaders);