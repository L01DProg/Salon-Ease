import { useCallback, useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function StaffAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("v1/staff/appointments");

      const data = response.data;

      setAppointments(
        Array.isArray(data) ? data : data.appointments || data.data || []
      );
    } catch (error) {
      console.error("Fetch appointments error:", error);

      setError(
        error.response?.data?.message || "Unable to retrieve your appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      await API.put(`v1/staff/appointments/${id}/status`, { status });

      setAppointments((previous) =>
        previous.map((item) => (item.id === id ? { ...item, status } : item))
      );

      alert("Appointment status updated successfully.");
    } catch (error) {
      console.error("Update status error:", error);

      alert(
        error.response?.data?.message || "Unable to update appointment status."
      );
    } finally {
      setUpdatingId(null);
    }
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

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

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

  return (
    <>
      <Sidebar type="staff" />

      <main className="dashboard-content">
        <div className="page-container container-fluid py-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">My Appointments</h2>
              <p className="text-muted mb-0">
                Manage your assigned customer appointments.
              </p>
            </div>

            <button
              className="btn btn-primary"
              onClick={fetchAppointments}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Total Appointments</p>
                      <h3 className="fw-bold mb-0">{appointments.length}</h3>
                    </div>
                    <i className="bi bi-calendar-check fs-1 text-primary"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Pending</p>
                      <h3 className="fw-bold mb-0">
                        {
                          appointments.filter((a) => a.status === "Pending")
                            .length
                        }
                      </h3>
                    </div>
                    <i className="bi bi-clock-history fs-1 text-warning"></i>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm rounded-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Completed</p>
                      <h3 className="fw-bold mb-0">
                        {
                          appointments.filter((a) => a.status === "Completed")
                            .length
                        }
                      </h3>
                    </div>
                    <i className="bi bi-check-circle fs-1 text-success"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-3">
            <div className="card-header bg-white border-0 py-3">
              <h5 className="fw-bold mb-0">Appointment List</h5>
            </div>

            <div className="card-body">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary"></div>
                  <p className="text-muted mt-3 mb-0">
                    Loading appointments...
                  </p>
                </div>
              ) : error ? (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  {error}
                  <button
                    className="btn btn-sm btn-outline-danger ms-3"
                    onClick={fetchAppointments}
                  >
                    Try Again
                  </button>
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x display-4 text-muted"></i>
                  <h5 className="fw-bold mt-3">No Appointments Found</h5>
                  <p className="text-muted">
                    You currently have no assigned appointments.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Services</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th style={{ minWidth: "170px" }}>Update Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {appointments.map((item) => (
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

                          <td>{formatDate(item.appointment_date)}</td>

                          <td>
                            {formatTime(item.start_time)}
                            <br />
                            <small className="text-muted">
                              to {formatTime(item.end_time)}
                            </small>
                          </td>

                          <td>
                            {item.services?.length > 0 ? (
                              item.services.map((service, index) => (
                                <span
                                  key={service.id || index}
                                  className="badge bg-light text-dark border me-1 mb-1"
                                >
                                  {service.service?.name ||
                                    service.name ||
                                    "Service"}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted">No services</span>
                            )}
                          </td>

                          <td>{item.booking_type || "N/A"}</td>

                          <td>{getStatusBadge(item.status)}</td>

                          <td>
                            {["Completed", "Cancelled"].includes(
                              item.status
                            ) ? (
                              <span className="text-muted small">
                                No further updates
                              </span>
                            ) : (
                              <select
                                className="form-select form-select-sm"
                                value={item.status}
                                disabled={updatingId === item.id}
                                onChange={(e) =>
                                  updateStatus(item.id, e.target.value)
                                }
                              >
                                {item.status === "Pending" && (
                                  <option value="Pending" disabled>
                                    Pending
                                  </option>
                                )}

                                {item.status === "Confirmed" && (
                                  <option value="Confirmed" disabled>
                                    Confirmed
                                  </option>
                                )}

                                <option value="Confirmed">Confirmed</option>
                                <option value="Preparing">Preparing</option>
                                <option value="Completed">Completed</option>
                              </select>
                            )}

                            {updatingId === item.id && (
                              <small className="text-primary">
                                Updating...
                              </small>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
