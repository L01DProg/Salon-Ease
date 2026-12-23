import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function StaffDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("v1/staff/appointments");
      const data = response.data;

      setAppointments(
        Array.isArray(data) ? data : data.appointments || data.data || []
      );
    } catch (err) {
      console.error("Staff dashboard error:", err);

      setError(
        err.response?.data?.message || "Unable to load your appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const todayAppointments = appointments
    .filter((item) => item.appointment_date === getToday())
    .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));

  const pending = appointments.filter(
    (item) => item.status === "Pending"
  ).length;

  const confirmed = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;

  const preparing = appointments.filter(
    (item) => item.status === "Preparing"
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const formatTime = (time) => {
    if (!time) return "N/A";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-PH", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      Pending: "bg-warning text-dark",
      Confirmed: "bg-primary",
      Preparing: "bg-info text-dark",
      Completed: "bg-success",
      Cancelled: "bg-danger",
    };

    return (
      <span className={`badge ${styles[status] || "bg-secondary"} px-3 py-2`}>
        {status}
      </span>
    );
  };

  const statistics = [
    {
      title: "Total Appointments",
      value: appointments.length,
      icon: "bi-calendar-check",
      color: "primary",
    },
    {
      title: "Pending",
      value: pending,
      icon: "bi-hourglass-split",
      color: "warning",
    },
    {
      title: "Preparing",
      value: preparing,
      icon: "bi-scissors",
      color: "info",
    },
    {
      title: "Completed",
      value: completed,
      icon: "bi-check-circle",
      color: "success",
    },
  ];

  return (
    <>
      <Sidebar type="staff" />

      <main className="dashboard-content">
        <div className="page-container container-fluid py-4">
          {/* Header */}
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
            <div>
              <h2 className="fw-bold mb-1">Staff Dashboard</h2>
              <p className="text-muted mb-0">
                Welcome! Here's an overview of your appointments.
              </p>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={fetchAppointments}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Refresh
              </button>

              <Link to="/staff/appointments" className="btn btn-outline-dark">
                <i className="bi bi-calendar3 me-2"></i>
                View Appointments
              </Link>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center">
              <span>
                <i className="bi bi-exclamation-circle me-2"></i>
                {error}
              </span>

              <button
                className="btn btn-sm btn-outline-danger"
                onClick={fetchAppointments}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Statistics */}
          <div className="row g-3 mb-4">
            {statistics.map((item) => (
              <div className="col-12 col-sm-6 col-xl-3" key={item.title}>
                <div className="card border-0 shadow-sm rounded-3 h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <p className="text-muted mb-2">{item.title}</p>

                        <h2 className="fw-bold mb-0">
                          {loading ? (
                            <span className="placeholder col-4"></span>
                          ) : (
                            item.value
                          )}
                        </h2>
                      </div>

                      <div
                        className={`bg-${item.color} bg-opacity-10 rounded-3 d-flex align-items-center justify-content-center`}
                        style={{ width: "55px", height: "55px" }}
                      >
                        <i
                          className={`bi ${item.icon} fs-3 text-${item.color}`}
                        ></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Confirmed Appointments */}
          <div className="card border-0 shadow-sm rounded-3 mb-4">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="fw-bold mb-1">Appointment Overview</h5>
                  <p className="text-muted small mb-0">
                    Current appointment status summary
                  </p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Confirmed</span>
                    <strong>{confirmed}</strong>
                  </div>

                  <div
                    className="progress"
                    role="progressbar"
                    style={{ height: "8px" }}
                  >
                    <div
                      className="progress-bar bg-primary"
                      style={{
                        width: `${
                          appointments.length
                            ? (confirmed / appointments.length) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Preparing</span>
                    <strong>{preparing}</strong>
                  </div>

                  <div
                    className="progress"
                    role="progressbar"
                    style={{ height: "8px" }}
                  >
                    <div
                      className="progress-bar bg-info"
                      style={{
                        width: `${
                          appointments.length
                            ? (preparing / appointments.length) * 100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-header bg-white border-0 p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h5 className="fw-bold mb-1">Today's Appointments</h5>
                  <p className="text-muted small mb-0">
                    Your scheduled customers for today.
                  </p>
                </div>

                <span className="badge bg-primary rounded-pill px-3 py-2">
                  {todayAppointments.length} Appointments
                </span>
              </div>
            </div>

            <div className="card-body p-4">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary"></div>
                  <p className="text-muted mt-3 mb-0">
                    Loading appointments...
                  </p>
                </div>
              ) : error ? (
                <div className="text-center py-4 text-muted">
                  Unable to display appointments.
                </div>
              ) : todayAppointments.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x display-4 text-muted"></i>
                  <h5 className="fw-bold mt-3">No Appointments Today</h5>
                  <p className="text-muted mb-0">
                    You don't have any scheduled appointments for today.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Customer</th>
                        <th>Time</th>
                        <th>Services</th>
                        <th>Booking Type</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {todayAppointments.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="fw-semibold">
                              {item.customer?.name ||
                                item.customer?.username ||
                                "Unknown Customer"}
                            </div>

                            <small className="text-muted">
                              {item.customer?.email || ""}
                            </small>
                          </td>

                          <td className="fw-semibold">
                            {formatTime(item.start_time)}
                          </td>

                          <td>
                            {item.services?.length > 0
                              ? item.services
                                  .map(
                                    (service) =>
                                      service.service?.name ||
                                      service.name ||
                                      "Service"
                                  )
                                  .join(", ")
                              : "No services"}
                          </td>

                          <td>{item.booking_type || "N/A"}</td>

                          <td>{getStatusBadge(item.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {!loading && appointments.length > 0 && (
              <div className="card-footer bg-white border-0 p-3 text-end">
                <Link
                  to="/staff/appointments"
                  className="btn btn-outline-primary btn-sm"
                >
                  Manage All Appointments
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
