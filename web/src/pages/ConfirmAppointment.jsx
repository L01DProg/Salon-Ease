import { useLocation, useNavigate } from "react-router-dom";

export default function ConfirmAppointment() {
  const navigate = useNavigate();
  const location = useLocation();

  let appointment = location.state?.appointment;

  if (!appointment) {
    try {
      appointment = JSON.parse(
        localStorage.getItem("confirmedAppointment") || "null"
      );
    } catch {
      appointment = null;
    }
  }

  if (!appointment) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="card border-0 shadow p-5 text-center">
          <i className="bi bi-exclamation-circle text-warning display-3"></i>
          <h4 className="fw-bold mt-3">No Appointment Found</h4>
          <p className="text-secondary">
            We couldn't find your appointment details.
          </p>
          <button className="btn btn-dark" onClick={() => navigate("/booking")}>
            Book an Appointment
          </button>
        </div>
      </div>
    );
  }

  const services = appointment.services || [];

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

  return (
    <div className="min-vh-100 bg-light py-5">
      <div className="container">
        <div
          className="card border-0 shadow-lg rounded-4 mx-auto"
          style={{ maxWidth: "750px" }}
        >
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="text-success display-1">
                <i className="bi bi-check-circle-fill"></i>
              </div>

              <h2 className="fw-bold mt-3">Appointment Submitted!</h2>

              <p className="text-secondary">
                Your appointment has been successfully submitted to Salon Ease.
              </p>

              <span className="badge bg-warning text-dark px-3 py-2">
                {appointment.status || "Pending"}
              </span>
            </div>

            <hr />

            <h5 className="fw-bold mb-3">Appointment Details</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <small className="text-secondary">Appointment ID</small>
                <p className="fw-semibold">#{appointment.id || "N/A"}</p>
              </div>

              <div className="col-md-6">
                <small className="text-secondary">Booking Type</small>
                <p className="fw-semibold">
                  {appointment.booking_type || "In-Salon"}
                </p>
              </div>

              <div className="col-md-6">
                <small className="text-secondary">Appointment Date</small>
                <p className="fw-semibold">
                  {formatDate(appointment.appointment_date)}
                </p>
              </div>

              <div className="col-md-6">
                <small className="text-secondary">Appointment Time</small>
                <p className="fw-semibold">
                  {formatTime(appointment.start_time)}
                </p>
              </div>

              <div className="col-md-6">
                <small className="text-secondary">Staff</small>
                <p className="fw-semibold">
                  {appointment.staff?.name || "Assigned Staff"}
                </p>
              </div>

              <div className="col-md-6">
                <small className="text-secondary">Total Price</small>
                <p className="fw-semibold">
                  ₱{Number(appointment.total_price || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <hr />

            <h5 className="fw-bold mb-3">Selected Services</h5>

            {services.length > 0 ? (
              services.map((item, index) => (
                <div
                  key={item.id || index}
                  className="d-flex justify-content-between border-bottom py-2"
                >
                  <span>{item.service?.name || item.name || "Service"}</span>

                  <strong>
                    ₱
                    {Number(
                      item.price || item.pivot?.price || 0
                    ).toLocaleString()}
                  </strong>
                </div>
              ))
            ) : (
              <p className="text-secondary">Service details unavailable.</p>
            )}

            {appointment.address && (
              <>
                <hr />
                <small className="text-secondary">Service Address</small>
                <p className="fw-semibold">{appointment.address}</p>
              </>
            )}

            <div className="alert alert-info mt-4">
              <i className="bi bi-info-circle me-2"></i>
              Your appointment is currently awaiting confirmation. Please check
              your My Appointments page for updates.
            </div>

            <div className="d-grid gap-2 mt-4">
              <button
                className="btn btn-dark btn-lg"
                onClick={() => navigate("/my-appointments")}
              >
                View My Appointments
              </button>

              <button
                className="btn btn-outline-dark"
                onClick={() => navigate("/home")}
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-secondary small mt-4">
          © {new Date().getFullYear()} Salon Ease. All Rights Reserved.
        </p>
      </div>
    </div>
  );
}
