import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function StaffAppointments() {
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const response = await API.get("/staff/appointments");
      setAppointments(response.data.data || response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/staff/appointments/${id}/status`, { status });
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update appointment.");
    }
  };

  return (
    <>
      <Sidebar type="staff" />

      <main className="dashboard-content">
        <div className="page-container">
          <h2>My Appointments</h2>
          <p className="text-muted">Manage your assigned customers.</p>

          <div className="card shadow-sm p-4 mt-4">
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Services</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((item) => (
                    <tr key={item.id}>
                      <td>{item.customer?.name}</td>
                      <td>{item.appointment_date}</td>
                      <td>{item.start_time?.slice(0, 5)}</td>
                      <td>
                        {item.services?.map((s) => s.service?.name).join(", ")}
                      </td>
                      <td>{item.booking_type}</td>
                      <td>{item.status}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={item.status}
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value)
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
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
