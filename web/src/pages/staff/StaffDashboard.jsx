import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function StaffDashboard() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    API.get("/staff/appointments")
      .then((response) => setAppointments(response.data.data || response.data))
      .catch((error) => console.error(error));
  }, []);

  const pending = appointments.filter((a) => a.status === "Pending").length;
  const preparing = appointments.filter((a) => a.status === "Preparing").length;
  const completed = appointments.filter((a) => a.status === "Completed").length;

  return (
    <>
      <Sidebar type="staff" />

      <main className="dashboard-content">
        <div className="page-container">
          <h2>Staff Dashboard</h2>
          <p className="text-muted">Manage your daily appointments.</p>

          <div className="row g-3 mt-3">
            {[
              ["Pending", pending, "bi-hourglass-split"],
              ["Preparing", preparing, "bi-scissors"],
              ["Completed", completed, "bi-check-circle"],
            ].map((item) => (
              <div className="col-md-4" key={item[0]}>
                <div className="stat-card shadow-sm">
                  <div className="stat-icon mb-3">
                    <i className={`bi ${item[2]}`}></i>
                  </div>
                  <p className="text-muted">{item[0]}</p>
                  <h2>{item[1]}</h2>
                </div>
              </div>
            ))}
          </div>

          <div className="card shadow-sm p-4 mt-4">
            <h4>Today's Appointments</h4>

            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Time</th>
                    <th>Services</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments
                    .filter(
                      (a) =>
                        a.appointment_date ===
                        new Date().toLocaleDateString("en-CA")
                    )
                    .map((item) => (
                      <tr key={item.id}>
                        <td>{item.customer?.name}</td>
                        <td>{item.start_time?.slice(0, 5)}</td>
                        <td>
                          {item.services
                            ?.map((s) => s.service?.name)
                            .join(", ")}
                        </td>
                        <td>{item.status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
