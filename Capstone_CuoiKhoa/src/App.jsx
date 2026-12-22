import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RoomListPage from "./pages/RoomListPage";
import RoomDetailPage from "./pages/RoomDetailPage";
import UserManagePage from "./pages/UserManagePage";
import AdminLocationPage from "./pages/AdminLocationPage";
import ChiTietViTriPage from "./pages/ChiTietViTriPage";
import AdminRoomPage from "./pages/AdminRoomPage";
import ChiTietPhongPage from "./pages/ChiTietPhongPage";
import AdminBookingPage from "./pages/AdminBookingPage";
import ChiTietDatPhongPage from "./pages/ChiTietDatPhongPage";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./components/AdminLayout";
import UserProfilePage from "./pages/UserProfilePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/rooms" element={<RoomListPage />} />
        <Route path="/rooms/:locationId" element={<RoomListPage />} />
        <Route path="/room-detail/:id" element={<RoomDetailPage />} />
        <Route path="/profile" element={<UserProfilePage />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/rooms" replace />} />
          <Route path="users" element={<UserManagePage />} />
          <Route path="locations" element={<AdminLocationPage />} />
          <Route path="locations/:id" element={<ChiTietViTriPage />} />
          <Route path="rooms" element={<AdminRoomPage />} />
          <Route path="rooms/:id" element={<ChiTietPhongPage />} />
          <Route path="bookings" element={<AdminBookingPage />} />
          <Route path="bookings/:id" element={<ChiTietDatPhongPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}