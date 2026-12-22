import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const extractData = (response) => {
    const payload = response?.data;

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.customers)) return payload.customers;
    if (Array.isArray(payload?.staff)) return payload.staff;

    return [];
  };

  const loadDashboard = async () => {
    setLoading(true);

    const requests = [
      {
        name: "Appointments",
        url: "/v1/admin/appointments",
        setter: setAppointments,
      },
      {
        name: "Customers",
        url: "/v1/admin/customers",
        setter: setCustomers,
      },
      {
        name: "Staff",
        url: "/v1/admin/staff",
        setter: setStaff,
      },
      {
        name: "Services",
        url: "/v1/services",
        setter: setServices,
      },
    ];

    try {
      await Promise.all(
        requests.map(async (request) => {
          try {
            const response = await API.get(request.url);
            const data = extractData(response);

            request.setter(data);

            console.log(`${request.name} fetched successfully:`, data);
          } catch (error) {
            console.error(
              `Unable to fetch ${request.name}:`,
              error.response?.data || error.message
            );

            request.setter([]);
          }
        })
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = [
    {
      title: "Total Appointments",
      value: appointments.length,
      icon: "bi-calendar-check",
      color: "text-primary",
      bg: "bg-primary-subtle",
    },
    {
      title: "Total Customers",
      value: customers.length,
      icon: "bi-people",
      color: "text-success",
      bg: "bg-success-subtle",
    },
    {
      title: "Staff Members",
      value: staff.length,
      icon: "bi-person-badge",
      color: "text-warning",
      bg: "bg-warning-subtle",
    },
    {
      title: "Available Services",
      value: services.length,
      icon: "bi-scissors",
      color: "text-info",
      bg: "bg-info-subtle",
    },
  ];

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/v1/admin/appointments/${id}/status`, { status });

      setAppointments((previous) =>
        previous.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch (error) {
      console.error("Update status error:", error.response?.data);
      alert(error.response?.data?.message || "Unable to update status.");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: "bg-warning-subtle text-warning-emphasis",
      Confirmed: "bg-primary-subtle text-primary-emphasis",
      Preparing: "bg-info-subtle text-info-emphasis",
      Completed: "bg-success-subtle text-success-emphasis",
      Cancelled: "bg-danger-subtle text-danger-emphasis",
    };

    return colors[status] || "bg-secondary-subtle text-secondary-emphasis";
  };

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
              <h2 className="fw-bold mt-2 mb-1">Dashboard Overview</h2>
              <p className="text-muted mb-0">
                Welcome back! Here's what's happening in your salon.
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 bg-white border rounded-3 p-3 shadow-sm">
              <div className="bg-primary-subtle text-primary rounded-circle p-2">
                <i className="bi bi-person-fill fs-5"></i>
              </div>
              <div>
                <div className="fw-semibold small">Administrator</div>
                <small className="text-muted">Salon Manager</small>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold mb-1">Business Overview</h5>
              <p className="text-muted small mb-0">
                Your salon's current statistics
              </p>
            </div>

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={loadDashboard}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </button>
          </div>

          <div className="row g-3 mb-4">
            {stats.map((stat, index) => (
              <div className="col-12 col-sm-6 col-xl-3" key={index}>
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div className={`${stat.bg} ${stat.color} rounded-3 p-3`}>
                        <i className={`bi ${stat.icon} fs-4`}></i>
                      </div>
                      <i className="bi bi-three-dots text-secondary fs-5"></i>
                    </div>

                    <p className="text-muted small mb-1">{stat.title}</p>

                    <h2 className="fw-bold mb-2">
                      {loading ? "..." : stat.value}
                    </h2>

                    <small className="text-muted">
                      <i className="bi bi-graph-up-arrow text-success me-1"></i>
                      Current records
                    </small>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Recent Appointments</h5>
                  <p className="text-muted small mb-0">
                    Manage and monitor your salon bookings
                  </p>
                </div>

                <span className="badge bg-light text-dark border px-3 py-2">
                  <i className="bi bi-calendar3 me-2"></i>
                  {appointments.length} Appointments
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Customer</th>
                      <th>Staff Member</th>
                      <th>Appointment Date</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <div className="spinner-border text-primary mb-2"></div>
                          <p className="text-muted mb-0">
                            Loading dashboard...
                          </p>
                        </td>
                      </tr>
                    ) : appointments.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-calendar-x display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">
                            No appointments found
                          </h6>
                          <p className="text-muted small mb-0">
                            New appointments will appear here.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      appointments.slice(0, 10).map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                style={{
                                  width: "38px",
                                  height: "38px",
                                  minWidth: "38px",
                                }}
                              >
                                {item.customer?.name
                                  ?.charAt(0)
                                  ?.toUpperCase() || "C"}
                              </div>

                              <div>
                                <div className="fw-semibold">
                                  {item.customer?.name || "Unknown Customer"}
                                </div>
                                <small className="text-muted">Customer</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="text-secondary">
                              <i className="bi bi-person-circle me-2"></i>
                              {item.staff?.name || "Not Assigned"}
                            </span>
                          </td>

                          <td>
                            <span className="text-secondary">
                              <i className="bi bi-calendar-event me-2"></i>
                              {item.appointment_date || "N/A"}
                            </span>
                          </td>

                          <td>
                            <span className="text-secondary">
                              <i className="bi bi-clock me-2"></i>
                              {item.start_time?.slice(0, 5) || "N/A"}
                            </span>
                          </td>

                          <td>
                            <div className="d-flex flex-column gap-2">
                              <span
                                className={`badge ${getStatusColor(
                                  item.status
                                )} align-self-start`}
                              >
                                {item.status}
                              </span>

                              <select
                                className="form-select form-select-sm"
                                value={item.status || "Pending"}
                                onChange={(e) =>
                                  updateStatus(item.id, e.target.value)
                                }
                              >
                                {[
                                  "Pending",
                                  "Confirmed",
                                  "Preparing",
                                  "Completed",
                                  "Cancelled",
                                ].map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && appointments.length > 10 && (
                <div className="border-top mt-3 pt-3">
                  <small className="text-muted">
                    Showing 10 of {appointments.length} appointments
                  </small>
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Salon Management System</span>
          </div>
        </div>
      </main>
    </div>
  );
}
