import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Booking from "./pages/Booking";
import ScheduleAppointment from "./pages/ScheduleAppointment";
import ConfirmAppointment from "./pages/ConfirmAppointment";
import MyAppointments from "./pages/MyAppointments";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageServices from "./pages/admin/ManageServices";
import ManageStaff from "./pages/admin/ManageStaff";
import ManageCustomers from "./pages/admin/ManageCustomers";
import ManageAppointments from "./pages/admin/ManageAppointments";
import ManageSchedules from "./pages/admin/ManageSchedules";

import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffAppointments from "./pages/staff/StaffAppointments";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer Pages */}
        <Route path="/home" element={<Home />} />
        <Route path="/services" element={<Services />} />

        <Route
          path="/booking"
          element={
            <ProtectedRoute roles={["Customer"]}>
              <Booking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/booking/schedule"
          element={
            <ProtectedRoute roles={["Customer"]}>
              <ScheduleAppointment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/booking/confirm"
          element={
            <ProtectedRoute roles={["Customer"]}>
              <ConfirmAppointment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute roles={["Customer"]}>
              <MyAppointments />
            </ProtectedRoute>
          }
        />

        {/* Admin Pages */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/services"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <ManageServices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/staff"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <ManageStaff />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <ManageCustomers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/appointments"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <ManageAppointments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/schedules"
          element={
            <ProtectedRoute roles={["Admin"]}>
              <ManageSchedules />
            </ProtectedRoute>
          }
        />

        {/* Staff Pages */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute roles={["Staff"]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/appointments"
          element={
            <ProtectedRoute roles={["Staff"]}>
              <StaffAppointments />
            </ProtectedRoute>
          }
        />

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
