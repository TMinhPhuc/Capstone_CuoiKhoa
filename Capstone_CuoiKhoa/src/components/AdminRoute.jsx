import { Navigate } from "react-router-dom";
import { userAdminLocalStorage, userLocalStorage } from "../services/localService";

export default function AdminRoute({ children }) {
//   const currentUser = userAdminLocalStorage.get() || userLocalStorage.get();

//   if (!currentUser || currentUser.role !== "ADMIN") {
//     return <Navigate to="/" replace />;
//   }

  return children;
}