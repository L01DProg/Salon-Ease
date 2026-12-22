import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

const initialForm = {
  staff_id: "",
  schedule_date: "",
  start_time: "09:00",
  end_time: "18:00",
  is_available: true,
};

export default function ManageSchedules() {
  const [schedules, setSchedules] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getArray = (response) => {
    const payload = response?.data;

    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.staff)) return payload.staff;
    if (Array.isArray(payload?.schedules)) return payload.schedules;

    return [];
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        API.get("/v1/admin/schedules"),
        API.get("/v1/admin/staff"),
      ]);

      if (results[0].status === "fulfilled") {
        setSchedules(getArray(results[0].value));
      } else {
        console.error(
          "Fetch schedules error:",
          results[0].reason?.response?.data || results[0].reason
        );
        setError(
          results[0].reason?.response?.data?.message ||
            "Unable to fetch staff schedules."
        );
      }

      if (results[1].status === "fulfilled") {
        setStaff(getArray(results[1].value));
      } else {
        console.error(
          "Fetch staff error:",
          results[1].reason?.response?.data || results[1].reason
        );
        setError((previous) =>
          previous
            ? `${previous} Staff list could not be loaded.`
            : "Unable to fetch staff members."
        );
      }
    } catch (err) {
      console.error("Fetch data error:", err);
      setError("Unable to load schedule information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const addSchedule = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.start_time >= form.end_time) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        staff_id: Number(form.staff_id),
        schedule_date: form.schedule_date,
        start_time: form.start_time,
        end_time: form.end_time,
        is_available: true,
      };

      const response = await API.post("/v1/admin/schedules", payload);

      setSuccess(
        response.data?.message || "Staff schedule added successfully."
      );

      setForm(initialForm);
      await fetchData();
    } catch (err) {
      console.error("Add schedule error:", err.response?.data || err);

      const validationErrors = err.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setError(
        firstValidationError ||
          err.response?.data?.message ||
          "Unable to save schedule."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (schedule) => {
    setError("");
    setSuccess("");
    setUpdatingId(schedule.id);

    const currentAvailability =
      schedule.is_available === true ||
      schedule.is_available === 1 ||
      schedule.is_available === "1";

    try {
      const response = await API.put(`/v1/admin/schedules/${schedule.id}`, {
        is_available: !currentAvailability,
      });

      setSuccess(response.data?.message || "Schedule availability updated.");

      await fetchData();
    } catch (err) {
      console.error("Update schedule error:", err.response?.data || err);

      setError(
        err.response?.data?.message || "Unable to update schedule availability."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      undefined,
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  const isAvailable = (schedule) =>
    schedule.is_available === true ||
    schedule.is_available === 1 ||
    schedule.is_available === "1";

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
              <h2 className="fw-bold mt-2 mb-1">Staff Schedules</h2>
              <p className="text-muted mb-0">
                Set and manage staff working hours and availability.
              </p>
            </div>

            <button
              className="btn btn-outline-primary px-4"
              onClick={fetchData}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </button>
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show">
              <i className="bi bi-exclamation-triangle me-2"></i>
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
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-primary-subtle text-primary rounded-3 p-3">
                    <i className="bi bi-calendar-week fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Total Schedules</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : schedules.length}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-success-subtle text-success rounded-3 p-3">
                    <i className="bi bi-check-circle fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Available</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : schedules.filter(isAvailable).length}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-warning-subtle text-warning rounded-3 p-3">
                    <i className="bi bi-people fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Staff Members</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : staff.length}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-4">
              <div className="mb-4">
                <h5 className="fw-bold mb-1">Add Staff Schedule</h5>
                <p className="text-muted small mb-0">
                  Assign a staff member and set their working hours.
                </p>
              </div>

              <form onSubmit={addSchedule}>
                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <label className="form-label fw-semibold">
                      Staff Member
                    </label>
                    <select
                      name="staff_id"
                      className="form-select"
                      value={form.staff_id}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Staff Member</option>
                      {staff.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name}
                        </option>
                      ))}
                    </select>

                    {!loading && staff.length === 0 && (
                      <small className="text-danger">
                        No staff members found. Add staff first.
                      </small>
                    )}
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label fw-semibold">
                      Schedule Date
                    </label>
                    <input
                      type="date"
                      name="schedule_date"
                      className="form-control"
                      value={form.schedule_date}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-6 col-md-2">
                    <label className="form-label fw-semibold">Start Time</label>
                    <input
                      type="time"
                      name="start_time"
                      className="form-control"
                      value={form.start_time}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-6 col-md-2">
                    <label className="form-label fw-semibold">End Time</label>
                    <input
                      type="time"
                      name="end_time"
                      className="form-control"
                      value={form.end_time}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={saving || staff.length === 0}
                    >
                      {saving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-plus-circle me-2"></i>
                          Add Schedule
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Staff Schedule Directory</h5>
                  <p className="text-muted small mb-0">
                    View and update staff availability.
                  </p>
                </div>

                <span className="badge bg-primary-subtle text-primary px-3 py-2">
                  {schedules.length} Schedules
                </span>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Staff Member</th>
                      <th>Schedule Date</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Availability</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <div className="spinner-border text-primary mb-2"></div>
                          <p className="text-muted mb-0">
                            Loading schedules...
                          </p>
                        </td>
                      </tr>
                    ) : schedules.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          <i className="bi bi-calendar-x display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">No schedules found</h6>
                          <p className="text-muted small mb-0">
                            Add a staff schedule to get started.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      schedules.map((schedule) => {
                        const available = isAvailable(schedule);

                        const staffMember =
                          schedule.staff ||
                          staff.find(
                            (person) =>
                              Number(person.id) === Number(schedule.staff_id)
                          );

                        return (
                          <tr key={schedule.id}>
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
                                  {staffMember?.name
                                    ?.charAt(0)
                                    ?.toUpperCase() || "S"}
                                </div>
                                <div>
                                  <div className="fw-semibold">
                                    {staffMember?.name || "Unknown Staff"}
                                  </div>
                                  <small className="text-muted">
                                    Staff ID: #{schedule.staff_id}
                                  </small>
                                </div>
                              </div>
                            </td>

                            <td>{formatDate(schedule.schedule_date)}</td>

                            <td>{schedule.start_time?.slice(0, 5) || "N/A"}</td>

                            <td>{schedule.end_time?.slice(0, 5) || "N/A"}</td>

                            <td>
                              <span
                                className={`badge rounded-pill px-3 py-2 ${
                                  available
                                    ? "bg-success-subtle text-success"
                                    : "bg-secondary-subtle text-secondary"
                                }`}
                              >
                                <i className="bi bi-circle-fill me-1 small"></i>
                                {available ? "Available" : "Unavailable"}
                              </span>
                            </td>

                            <td>
                              <button
                                className={`btn btn-sm ${
                                  available
                                    ? "btn-outline-danger"
                                    : "btn-outline-success"
                                }`}
                                onClick={() => toggleAvailability(schedule)}
                                disabled={updatingId === schedule.id}
                              >
                                {updatingId === schedule.id ? (
                                  <span className="spinner-border spinner-border-sm"></span>
                                ) : available ? (
                                  "Set Unavailable"
                                ) : (
                                  "Set Available"
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Staff Schedule Management</span>
          </div>
        </div>
      </main>
    </div>
  );
}
