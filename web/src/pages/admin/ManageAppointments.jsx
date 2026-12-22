import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

const statuses = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Completed",
  "Cancelled",
];

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/v1/admin/appointments");

      const data = response.data?.data;

      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch appointments error:", err.response?.data || err);

      setError(err.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    setError("");
    setSuccess("");
    setUpdatingId(id);

    try {
      const response = await API.put(`/v1/admin/appointments/${id}/status`, {
        status,
      });

      setAppointments((previous) =>
        previous.map((item) => (item.id === id ? { ...item, status } : item))
      );

      setSuccess(
        response.data?.message || "Appointment status updated successfully."
      );
    } catch (err) {
      console.error("Update appointment error:", err.response?.data || err);

      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setError(
        firstError || err.response?.data?.message || "Status update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    filter === "All"
      ? appointments
      : appointments.filter((item) => item.status === filter);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  const formatTime = (time) => {
    if (!time) return "N/A";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
        return "bg-warning-subtle text-warning-emphasis";
      case "Confirmed":
        return "bg-primary-subtle text-primary";
      case "Preparing":
        return "bg-info-subtle text-info-emphasis";
      case "Completed":
        return "bg-success-subtle text-success";
      case "Cancelled":
        return "bg-danger-subtle text-danger";
      default:
        return "bg-secondary-subtle text-secondary";
    }
  };

  const countStatus = (status) =>
    appointments.filter((item) => item.status === status).length;

  return (
    <div className="bg-light min-vh-100">
      <Sidebar type="admin" />

      <main className="dashboard-content">
        <div className="container-fluid p-3 p-md-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <span className="text-uppercase text-secondary small fw-bold">
                SalonEase Management
              </span>

              <h2 className="fw-bold mt-2 mb-1">Manage Appointments</h2>

              <p className="text-muted mb-0">
                Review, monitor, and manage all customer bookings.
              </p>
            </div>

            <button
              className="btn btn-outline-dark px-4"
              onClick={fetchAppointments}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </button>
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}

              <button
                type="button"
                className="btn-close"
                onClick={() => setError("")}
              ></button>
            </div>
          )}

          {success && (
            <div className="alert alert-success alert-dismissible fade show">
              <i className="bi bi-check-circle me-2"></i>
              {success}

              <button
                type="button"
                className="btn-close"
                onClick={() => setSuccess("")}
              ></button>
            </div>
          )}

          <div className="row g-3 mb-4">
            <div className="col-6 col-lg">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-3">
                  <div className="text-muted small mb-2">
                    Total Appointments
                  </div>
                  <h3 className="fw-bold mb-0">
                    {loading ? "..." : appointments.length}
                  </h3>
                </div>
              </div>
            </div>

            {statuses.map((status) => (
              <div className="col-6 col-lg" key={status}>
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-3">
                    <div className="text-muted small mb-2">{status}</div>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : countStatus(status)}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Appointment Directory</h5>
                  <p className="text-muted small mb-0">
                    View customer bookings and update their status.
                  </p>
                </div>

                <div>
                  <label className="form-label small fw-semibold">
                    Filter by Status
                  </label>

                  <select
                    className="form-select"
                    style={{ minWidth: "180px" }}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="All">All Appointments</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Customer</th>
                      <th>Staff</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Type</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="text-center py-5">
                          <div className="spinner-border text-dark mb-2"></div>
                          <p className="text-muted mb-0">
                            Loading appointments...
                          </p>
                        </td>
                      </tr>
                    ) : filtered.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-5">
                          <i className="bi bi-calendar-x display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">
                            No appointments found
                          </h6>
                          <p className="text-muted small mb-0">
                            There are no appointments matching this filter.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="fw-semibold">
                              {item.customer?.name || "Unknown Customer"}
                            </div>
                            <small className="text-muted">
                              {item.customer?.email || ""}
                            </small>
                          </td>

                          <td>{item.staff?.name || "Not Assigned"}</td>

                          <td>{formatDate(item.appointment_date)}</td>

                          <td>{formatTime(item.start_time)}</td>

                          <td>{item.booking_type || "N/A"}</td>

                          <td className="fw-semibold">
                            ₱
                            {Number(item.total_price || 0).toLocaleString(
                              "en-PH",
                              { minimumFractionDigits: 2 }
                            )}
                          </td>

                          <td>
                            <div className="d-flex flex-column gap-2">
                              <span
                                className={`badge rounded-pill px-3 py-2 ${getStatusClass(
                                  item.status
                                )}`}
                                style={{ width: "fit-content" }}
                              >
                                {item.status}
                              </span>

                              <select
                                className="form-select form-select-sm"
                                value={item.status}
                                disabled={updatingId === item.id}
                                onChange={(e) =>
                                  updateStatus(item.id, e.target.value)
                                }
                              >
                                {statuses.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>

                              {updatingId === item.id && (
                                <small className="text-muted">
                                  Updating...
                                </small>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  Showing {filtered.length} of {appointments.length}{" "}
                  appointments
                </small>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Appointment Management</span>
          </div>
        </div>
      </main>
    </div>
  );
}
