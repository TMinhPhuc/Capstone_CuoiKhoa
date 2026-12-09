import apiClient from "./apiClient";
import { mockUserList } from "../data/mockData";

export const getUserList = async () => {
  try {
    const response = await apiClient.get("/users");
    return response.data?.content || mockUserList;
  } catch {
    return mockUserList;
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(`/users/${userId}`);
    return response.data?.content || null;
  } catch {
    return mockUserList.find((item) => item.id === Number(userId)) || null;
  }
};

export const createUser = (userData) => {
  return apiClient.post("/users", userData);
};

export const updateUser = (userId, userData) => {
  return apiClient.put(`/users/${userId}`, userData);
};

export const deleteUser = (userId) => {
  return apiClient.delete(`/users?id=${userId}`);
};