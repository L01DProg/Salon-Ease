
import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function ManageStaff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone_number: "",
    password: "",
    role: "Staff",
  });

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const fetchStaff = async () => {
    try {
      const response = await API.get("/v1/admin/staff");
      setStaff(response.data.data || []);
    } catch (error) {
      console.error("Fetch staff error:", error);
      alert(error.response?.data?.message || "Unable to load staff.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const createStaff = async (e) => {
    e.preventDefault();

    if (form.password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.post("/v1/admin/staff", {
        name: form.name,
        email: form.email,
        phone_number: form.phone_number,
        password: form.password,
        role: "Staff",
      });

      alert(response.data.message || "Staff account created successfully.");

      setForm({
        name: "",
        email: "",
        phone_number: "",
        password: "",
        role: "Staff",
      });

      setShowForm(false);
      await fetchStaff();
    } catch (error) {
      console.error("Create staff error:", error);

      const errors = error.response?.data?.errors;

      if (errors) {
        alert(Object.values(errors).flat().join("\n"));
      } else {
        alert(error.response?.data?.message || "Unable to create staff.");
      }
    } finally {
      setSaving(false);
    }
  };

  const filteredStaff = staff.filter((person) =>
    `${person.name} ${person.email} ${person.phone_number || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeStaff = staff.filter(
    (person) => person.is_active === true || person.is_active === 1
  ).length;

  const inactiveStaff = staff.length - activeStaff;

  return (
    <div className="bg-light min-vh-100">
      <Sidebar />

      <main className="dashboard-content">
        <div className="container-fluid p-3 p-md-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <span className="text-uppercase text-secondary small fw-bold">
                SalonEase Management
              </span>
              <h2 className="fw-bold mt-2 mb-1">Manage Staff</h2>
              <p className="text-muted mb-0">
                Manage your salon employees and staff accounts.
              </p>
            </div>

            <button
              className={`btn ${
                showForm ? "btn-outline-secondary" : "btn-primary"
              } px-4 py-2`}
              onClick={() => setShowForm(!showForm)}
            >
              <i
                className={`bi ${
                  showForm ? "bi-x-lg" : "bi-person-plus"
                } me-2`}
              ></i>
              {showForm ? "Close Form" : "Add Staff"}
            </button>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-primary-subtle text-primary rounded-3 p-3">
                    <i className="bi bi-people fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Total Staff</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : staff.length}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-success-subtle text-success rounded-3 p-3">
                    <i className="bi bi-person-check fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Active Staff</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : activeStaff}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-danger-subtle text-danger rounded-3 p-3">
                    <i className="bi bi-person-x fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Inactive Staff</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : inactiveStaff}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showForm && (
            <div className="card border-0 shadow-sm rounded-4 mb-4">
              <div className="card-header bg-white border-0 p-4">
                <h5 className="fw-bold mb-1">Create Staff Account</h5>
                <p className="text-muted small mb-0">
                  Enter the employee information below.
                </p>
              </div>

              <div className="card-body px-4 pb-4">
                <form onSubmit={createStaff}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">
                        Full Name
                      </label>
                      <input
                        className="form-control"
                        placeholder="Enter full name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">
                        Email Address
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Enter email address"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="Enter phone number"
                        value={form.phone_number}
                        onChange={(e) =>
                          setForm({ ...form, phone_number: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">
                        Temporary Password
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Minimum 8 characters"
                        minLength={8}
                        value={form.password}
                        onChange={(e) =>
                          setForm({ ...form, password: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">
                        Staff Role
                      </label>
                      <select
                        className="form-select"
                        value={form.role}
                        onChange={(e) =>
                          setForm({ ...form, role: e.target.value })
                        }
                      >
                        <option value="Staff">Staff</option>
                      </select>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4">
                    <button
                      type="button"
                      className="btn btn-light border px-4"
                      onClick={() => setShowForm(false)}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary px-4"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          Create Account
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Staff Directory</h5>
                  <p className="text-muted small mb-0">
                    View all registered salon employees.
                  </p>
                </div>

                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search staff..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Staff Member</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Role</th>
                      <th>Account Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <div className="spinner-border text-primary mb-2"></div>
                          <p className="text-muted mb-0">Loading staff...</p>
                        </td>
                      </tr>
                    ) : filteredStaff.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-people display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">
                            No staff members found
                          </h6>
                          <p className="text-muted small mb-0">
                            Try another search or add a new staff member.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredStaff.map((person) => {
                        const isActive =
                          person.is_active === true ||
                          person.is_active === 1;

                        return (
                          <tr key={person.id}>
                            <td>
                              <div className="d-flex align-items-center gap-3">
                                <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold">
                                  {person.name?.charAt(0)?.toUpperCase()}
                                </div>
                                <div>
                                  <div className="fw-semibold">
                                    {person.name}
                                  </div>
                                  <small className="text-muted">
                                    Staff ID: #{person.id}
                                  </small>
                                </div>
                              </div>
                            </td>

                            <td>{person.email}</td>

                            <td>
                              {person.phone_number || (
                                <span className="text-muted">
                                  Not provided
                                </span>
                              )}
                            </td>

                            <td>
                              <span className="badge bg-primary-subtle text-primary px-3 py-2">
                                {person.role || "Staff"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`badge rounded-pill px-3 py-2 ${
                                  isActive
                                    ? "bg-success-subtle text-success"
                                    : "bg-danger-subtle text-danger"
                                }`}
                              >
                                <i className="bi bi-circle-fill me-1 small"></i>
                                {isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && filteredStaff.length > 0 && (
                <div className="border-top mt-3 pt-3">
                  <small className="text-muted">
                    Showing {filteredStaff.length} of {staff.length} staff
                    members
                  </small>
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Staff Management</span>
          </div>
        </div>
      </main>
    </div>
  );
}
