import { httpsNoLoading } from "./config";

export const getCommentsByRoom = async (roomId) => {
  try {
    const response = await httpsNoLoading.get(
      `/binh-luan/lay-binh-luan-theo-phong/${roomId}`
    );
    return response.data?.content || [];
  } catch {
    return [];
  }
};

export const createComment = (commentData) => {
  return httpsNoLoading.post("/binh-luan", commentData);
};