import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";

export default function MyAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("v1/my-appointments");

      const data = response.data;

      const appointmentList = Array.isArray(data)
        ? data
        : data.appointments || data.data || [];

      setAppointments(appointmentList);
    } catch (error) {
      console.error("Fetch appointments error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        navigate("/login");
        return;
      }

      setError(
        error.response?.data?.message ||
          "Unable to load your appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const cancelAppointment = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);
      setError("");

      await API.put(`/appointments/${id}/cancel`);

      alert("Appointment cancelled successfully.");

      await fetchAppointments();
    } catch (error) {
      console.error("Cancel appointment error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to cancel appointment. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const statusClass = (status) => {
    const classes = {
      Pending: "bg-warning text-dark",
      Confirmed: "bg-primary",
      Preparing: "bg-info text-dark",
      Completed: "bg-success",
      Cancelled: "bg-danger",
    };

    return classes[status] || "bg-secondary";
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) return "Not available";

    const [hours, minutes] = time.split(":");

    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getServiceName = (item) => {
    return item.service?.name || item.name || "Salon Service";
  };

  const getServicePrice = (item) => {
    return Number(item.price ?? item.pivot?.price ?? 0);
  };

  return (
    <>
      <Navbar />

      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
            <div>
              <h2 className="fw-bold mb-1">My Appointments</h2>
              <p className="text-secondary mb-0">
                Track and manage your salon appointments.
              </p>
            </div>

            <button
              className="btn btn-dark"
              onClick={() => navigate("/booking")}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Book Appointment
            </button>
          </div>

          {error && (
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
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-dark"></div>
              <p className="text-secondary mt-3">
                Loading your appointments...
              </p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body text-center py-5">
                <i className="bi bi-calendar-x display-1 text-secondary"></i>
                <h5 className="fw-bold mt-3">No Appointments Yet</h5>
                <p className="text-secondary">
                  You haven't booked an appointment.
                </p>

                <button
                  className="btn btn-dark mt-2"
                  onClick={() => navigate("/booking")}
                >
                  Book Your First Appointment
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-3">
                <span className="badge bg-dark px-3 py-2">
                  {appointments.length} Appointment(s)
                </span>
              </div>

              <div className="row g-4">
                {appointments.map((appointment) => (
                  <div className="col-lg-6" key={appointment.id}>
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                      <div className="card-body p-4">
                        <div className="d-flex justify-content-between align-items-center gap-2">
                          <div>
                            <small className="text-secondary">
                              Appointment Reference
                            </small>
                            <h5 className="fw-bold mb-0">#{appointment.id}</h5>
                          </div>

                          <span
                            className={`badge ${statusClass(
                              appointment.status
                            )} px-3 py-2`}
                          >
                            {appointment.status || "Pending"}
                          </span>
                        </div>

                        <hr />

                        <div className="row g-3">
                          <div className="col-6">
                            <small className="text-secondary">
                              <i className="bi bi-calendar3 me-1"></i>
                              Appointment Date
                            </small>
                            <p className="fw-semibold mb-0">
                              {formatDate(appointment.appointment_date)}
                            </p>
                          </div>

                          <div className="col-6">
                            <small className="text-secondary">
                              <i className="bi bi-clock me-1"></i>
                              Appointment Time
                            </small>
                            <p className="fw-semibold mb-0">
                              {formatTime(appointment.start_time)}
                            </p>
                          </div>

                          <div className="col-6">
                            <small className="text-secondary">
                              <i className="bi bi-person me-1"></i>
                              Staff
                            </small>
                            <p className="fw-semibold mb-0">
                              {appointment.staff?.name || "Not assigned"}
                            </p>
                          </div>

                          <div className="col-6">
                            <small className="text-secondary">
                              <i className="bi bi-geo-alt me-1"></i>
                              Booking Type
                            </small>
                            <p className="fw-semibold mb-0">
                              {appointment.booking_type || "In-Salon"}
                            </p>
                          </div>
                        </div>

                        {appointment.address && (
                          <div className="mt-3">
                            <small className="text-secondary">
                              Service Address
                            </small>
                            <p className="fw-semibold mb-0">
                              {appointment.address}
                            </p>
                          </div>
                        )}

                        <hr />

                        <h6 className="fw-bold mb-3">
                          <i className="bi bi-scissors me-2"></i>
                          Selected Services
                        </h6>

                        {appointment.services?.length > 0 ? (
                          appointment.services.map((item, index) => (
                            <div
                              key={item.id || index}
                              className="d-flex justify-content-between align-items-center mb-2 gap-2"
                            >
                              <span>{getServiceName(item)}</span>
                              <strong>
                                ₱
                                {getServicePrice(item).toLocaleString("en-PH", {
                                  minimumFractionDigits: 2,
                                })}
                              </strong>
                            </div>
                          ))
                        ) : (
                          <p className="text-secondary small">
                            No service details available.
                          </p>
                        )}

                        <hr />

                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-bold">Total Amount</span>
                          <h5 className="fw-bold text-primary mb-0">
                            ₱
                            {Number(
                              appointment.total_price || 0
                            ).toLocaleString("en-PH", {
                              minimumFractionDigits: 2,
                            })}
                          </h5>
                        </div>

                        {!["Completed", "Cancelled"].includes(
                          appointment.status
                        ) && (
                          <button
                            className="btn btn-outline-danger w-100 mt-4"
                            disabled={cancellingId === appointment.id}
                            onClick={() => cancelAppointment(appointment.id)}
                          >
                            {cancellingId === appointment.id ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-x-circle me-2"></i>
                                Cancel Appointment
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
