import { httpsNoLoading, httpsAdmin } from "./config";

export const getRoomsByLocation = async (locationId) => {
  try {
    const response = await httpsNoLoading.get(
      `/phong-thue/lay-phong-theo-vi-tri?maViTri=${locationId}`
    );
    return response.data?.content || [];
  } catch {
    return [];
  }
};

export const getAllRooms = async () => {
  try {
    const response = await httpsNoLoading.get("/phong-thue");
    return response.data?.content || [];
  } catch {
    return [];
  }
};

export const getRoomList = getAllRooms;

export const getRoomById = async (roomId) => {
  try {
    const response = await httpsNoLoading.get(`/phong-thue/${roomId}`);
    return response.data?.content || null;
  } catch {
    return null;
  }
};

export const getRoomDetail = getRoomById;

export const createRoom = (roomData) => {
  return httpsAdmin.post("/phong-thue", roomData);
};

export const updateRoom = (roomData) => {
  return httpsAdmin.put(`/phong-thue/${roomData.id}`, roomData);
};

export const deleteRoom = (roomId) => {
  return httpsAdmin.delete(`/phong-thue/${roomId}`);
};