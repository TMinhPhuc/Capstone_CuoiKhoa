import { httpsNoLoading, httpsAdmin } from "./config";

export const userServ = {
  login: (values) => httpsNoLoading.post("/auth/signin", values),
  signup: (values) => httpsNoLoading.post("/auth/signup", values),
  getUsersPage: (index = 1, keyword = "") =>
    httpsAdmin.get(
      `/users/phan-trang-tim-kiem?pageIndex=${index}&pageSize=10&keyword=${keyword}`
    ),
  getAllUsers: () => httpsAdmin.get("/users"),
  getUserByID: (id) => httpsAdmin.get(`/users/${id}`),
  createNewUser: (user) => httpsAdmin.post("/users", user),
  deleteUser: (id) => httpsAdmin.delete(`/users?id=${id}`),
  updateUser: (userUpdate) => httpsAdmin.put(`/users/${userUpdate.id}`, userUpdate),
  searchUser: (key) => httpsAdmin.get(`/users/search/${key}`),
  updateAvatar: (avatar) => httpsAdmin.post("/users/upload-avatar", avatar),
};

export const roomServ = {
  getAllRooms: () => httpsAdmin.get("/phong-thue"),
  getRoomsByLocation: (maViTri) =>
    httpsNoLoading.get(`/phong-thue/lay-phong-theo-vi-tri?maViTri=${maViTri}`),
  getRoomByID: (id) => httpsNoLoading.get(`/phong-thue/${id}`),
  createRoom: (data) => httpsAdmin.post("/phong-thue", data),
  uploadPhotoRoom: (id, photo) =>
    httpsAdmin.post(`/phong-thue/upload-hinh-phong?maPhong=${id}`, photo),
  deleteRoom: (id) => httpsAdmin.delete(`/phong-thue/${id}`),
  updateRoom: (data) => httpsAdmin.put(`/phong-thue/${data.id}`, data),
};

export const locationServ = {
  getLocationPage: (pageIndex = 1, pageSize = 8, keyword = "") =>
    httpsNoLoading.get(
      `/vi-tri/phan-trang-tim-kiem?pageIndex=${pageIndex}&pageSize=${pageSize}&keyword=${keyword}`
    ),
  getAllLocations: () => httpsNoLoading.get("/vi-tri"),
  getLocationByID: (id) => httpsNoLoading.get(`/vi-tri/${id}`),
  createLocation: (data) => httpsAdmin.post("/vi-tri", data),
  updateLocation: (data) => httpsAdmin.put(`/vi-tri/${data.id}`, data),
  deleteLocation: (id) => httpsAdmin.delete(`/vi-tri/${id}`),
  uploadPhotoLocation: (id, photo) =>
    httpsAdmin.post(`/vi-tri/upload-hinh-vitri?maViTri=${id}`, photo),
};

export const bookingSer = {
  getAllBookings: () => httpsAdmin.get("/dat-phong"),
  getBookingsByUser: (userId) =>
    httpsNoLoading.get(`/dat-phong/lay-theo-nguoi-dung/${userId}`),
  createBooking: (data) => httpsNoLoading.post("/dat-phong", data),
  deleteBooking: (id) => httpsAdmin.delete(`/dat-phong/${id}`),
};