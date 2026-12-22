import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

export default function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/v1/admin/customers");

      console.log("Customers:", response.data);

      const payload = response.data;

      const data = Array.isArray(payload)
        ? payload
        : payload.data || payload.customers || [];

      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Customer fetching error:", err);
      console.error("Server response:", err.response?.data);

      setError(
        err.response?.data?.message ||
          "Unable to load customers. Please check your connection."
      );

      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name || ""} ${customer.email || ""} ${
      customer.phone_number || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const isCustomerActive = (customer) =>
    customer.is_active === true ||
    customer.is_active === 1 ||
    customer.is_active === "1";

  const activeCustomers = customers.filter(isCustomerActive).length;
  const inactiveCustomers = customers.length - activeCustomers;

  return (
    <div className="bg-light min-vh-100">
      <Sidebar type="admin" />

      <main className="min-vh-100">
        <div className="container-fluid p-3 p-md-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <span className="text-uppercase text-secondary small fw-bold">
                SalonEase Management
              </span>

              <h2 className="fw-bold mt-2 mb-1">Manage Customers</h2>

              <p className="text-muted mb-0">
                View all registered salon customers.
              </p>
            </div>

            <button
              className="btn btn-outline-primary px-4"
              onClick={fetchCustomers}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </button>
          </div>

          {error && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center">
              <span>{error}</span>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={fetchCustomers}
              >
                Retry
              </button>
            </div>
          )}

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-primary-subtle text-primary rounded-3 p-3">
                    <i className="bi bi-people fs-4"></i>
                  </div>

                  <div>
                    <p className="text-muted small mb-1">Total Customers</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : customers.length}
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
                    <p className="text-muted small mb-1">Active Customers</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : activeCustomers}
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
                    <p className="text-muted small mb-1">Inactive Customers</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : inactiveCustomers}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Customer Directory</h5>
                  <p className="text-muted small mb-0">
                    All registered customer accounts.
                  </p>
                </div>

                <div className="input-group" style={{ maxWidth: "350px" }}>
                  <span className="input-group-text bg-light">
                    <i className="bi bi-search"></i>
                  </span>

                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search customers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Customer</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Registered Date</th>
                      <th>Account Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <div className="spinner-border text-primary mb-2"></div>
                          <p className="text-muted mb-0">
                            Loading customers...
                          </p>
                        </td>
                      </tr>
                    ) : filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-people display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">No customers found</h6>
                          <p className="text-muted small mb-0">
                            No matching customer records were found.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map((customer) => (
                        <tr key={customer.id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                style={{
                                  width: "42px",
                                  height: "42px",
                                  minWidth: "42px",
                                }}
                              >
                                {customer.name?.charAt(0)?.toUpperCase() || "C"}
                              </div>

                              <div>
                                <div className="fw-semibold">
                                  {customer.name || "Unnamed Customer"}
                                </div>
                                <small className="text-muted">
                                  Customer ID: #{customer.id}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>{customer.email || "N/A"}</td>

                          <td>
                            {customer.phone_number || (
                              <span className="text-muted">Not provided</span>
                            )}
                          </td>

                          <td>
                            {customer.created_at
                              ? new Date(
                                  customer.created_at
                                ).toLocaleDateString()
                              : "N/A"}
                          </td>

                          <td>
                            {customer.is_active == null ? (
                              <span className="badge bg-secondary-subtle text-secondary rounded-pill px-3 py-2">
                                Unknown
                              </span>
                            ) : (
                              <span
                                className={`badge rounded-pill px-3 py-2 ${
                                  isCustomerActive(customer)
                                    ? "bg-success-subtle text-success"
                                    : "bg-danger-subtle text-danger"
                                }`}
                              >
                                <i className="bi bi-circle-fill me-1 small"></i>
                                {isCustomerActive(customer)
                                  ? "Active"
                                  : "Inactive"}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && filteredCustomers.length > 0 && (
                <div className="border-top mt-3 pt-3">
                  <small className="text-muted">
                    Showing {filteredCustomers.length} of {customers.length}{" "}
                    customers
                  </small>
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Customer Management</span>
          </div>
        </div>
      </main>
    </div>
  );
}
