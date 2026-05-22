import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const token = localStorage.getItem("moniverseToken");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}