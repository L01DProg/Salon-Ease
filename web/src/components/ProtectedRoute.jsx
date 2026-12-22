import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, roles = [] }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0) {
    const normalizedRole = (role || "").toLowerCase();

    const allowedRoles = roles.map((item) => item.toLowerCase());

    if (!allowedRoles.includes(normalizedRole)) {
      if (normalizedRole === "admin") {
        return <Navigate to="/admin" replace />;
      }

      if (normalizedRole === "staff") {
        return <Navigate to="/staff" replace />;
      }

      return <Navigate to="/home" replace />;
    }
  }

  return children;
}
