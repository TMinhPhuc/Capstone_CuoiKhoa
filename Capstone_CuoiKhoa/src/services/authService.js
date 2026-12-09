import apiClient from "./apiClient";

export const registerUser = (userData) => {
  return apiClient.post("/auth/signup", userData);
};

export const loginUser = (loginData) => {
  return apiClient.post("/auth/signin", loginData);
};