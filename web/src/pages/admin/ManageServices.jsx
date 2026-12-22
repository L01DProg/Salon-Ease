import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import API from "../../services/api";

const emptyForm = {
  name: "",
  description: "",
  duration: "",
  price: "",
};

export default function ManageServices() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/v1/services");

      const data = response.data?.data;

      setServices(
        Array.isArray(data)
          ? data
          : Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error("Fetch services error:", err.response?.data || err);
      setError(err.response?.data?.message || "Unable to load salon services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveService = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        duration: Number(form.duration),
        price: Number(form.price),
      };

      let response;

      if (editing) {
        response = await API.put(`/v1/admin/services/${editing}`, payload);
      } else {
        response = await API.post("/v1/admin/services", payload);
      }

      setSuccess(
        response.data?.message ||
          (editing
            ? "Service updated successfully."
            : "Service created successfully.")
      );

      setForm(emptyForm);
      setEditing(null);
      setShowForm(false);

      await fetchServices();
    } catch (err) {
      console.error("Save service error:", err.response?.data || err);

      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setError(
        firstError || err.response?.data?.message || "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  };

  const editService = (service) => {
    setEditing(service.id);

    setForm({
      name: service.name || "",
      description: service.description || "",
      duration: service.duration ?? "",
      price: service.price ?? "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const cancelForm = () => {
    setForm(emptyForm);
    setEditing(null);
    setShowForm(false);
    setError("");
  };

  const deleteService = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      const response = await API.delete(`/v1/admin/services/${id}`);

      setSuccess(response.data?.message || "Service deleted successfully.");

      setServices((previous) =>
        previous.filter((service) => service.id !== id)
      );
    } catch (err) {
      console.error("Delete service error:", err.response?.data || err);

      setError(err.response?.data?.message || "Unable to delete service.");
    } finally {
      setDeletingId(null);
    }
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

              <h2 className="fw-bold mt-2 mb-1">Manage Services</h2>

              <p className="text-muted mb-0">
                Manage salon services, descriptions, duration, and pricing.
              </p>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-dark"
                onClick={fetchServices}
                disabled={loading}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Refresh
              </button>

              <button
                className="btn btn-dark"
                onClick={() => {
                  if (showForm && !editing) {
                    cancelForm();
                  } else {
                    setEditing(null);
                    setForm(emptyForm);
                    setShowForm(true);
                    setError("");
                    setSuccess("");
                  }
                }}
              >
                <i className="bi bi-plus-lg me-2"></i>
                Add Service
              </button>
            </div>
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
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-primary-subtle text-primary rounded-3 p-3">
                    <i className="bi bi-scissors fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Total Services</p>
                    <h3 className="fw-bold mb-0">
                      {loading ? "..." : services.length}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-success-subtle text-success rounded-3 p-3">
                    <i className="bi bi-currency-dollar fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Average Price</p>
                    <h3 className="fw-bold mb-0">
                      {loading || services.length === 0
                        ? "₱0.00"
                        : `₱${(
                            services.reduce(
                              (total, service) =>
                                total + Number(service.price || 0),
                              0
                            ) / services.length
                          ).toFixed(2)}`}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 d-flex align-items-center gap-3">
                  <div className="bg-warning-subtle text-warning rounded-3 p-3">
                    <i className="bi bi-clock fs-4"></i>
                  </div>
                  <div>
                    <p className="text-muted small mb-1">Average Duration</p>
                    <h3 className="fw-bold mb-0">
                      {loading || services.length === 0
                        ? "0 min"
                        : `${Math.round(
                            services.reduce(
                              (total, service) =>
                                total + Number(service.duration || 0),
                              0
                            ) / services.length
                          )} min`}
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showForm && (
            <div className="card border-0 shadow-sm rounded-4 mb-4">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold mb-1">
                      {editing ? "Edit Service" : "Add New Service"}
                    </h5>
                    <p className="text-muted small mb-0">
                      Enter the salon service information below.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={cancelForm}
                  ></button>
                </div>

                <form onSubmit={saveService}>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">
                        Service Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        placeholder="e.g. Haircut"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">
                        Duration (minutes)
                      </label>
                      <input
                        type="number"
                        name="duration"
                        min="1"
                        className="form-control"
                        placeholder="e.g. 60"
                        value={form.duration}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">
                        Price (₱)
                      </label>
                      <input
                        type="number"
                        name="price"
                        min="0"
                        step="0.01"
                        className="form-control"
                        placeholder="e.g. 500"
                        value={form.price}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold">
                        Description
                      </label>
                      <textarea
                        name="description"
                        className="form-control"
                        rows="2"
                        placeholder="Describe the salon service..."
                        value={form.description}
                        onChange={handleChange}
                      ></textarea>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-4">
                    <button
                      type="submit"
                      className="btn btn-dark px-4"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2"></i>
                          {editing ? "Update Service" : "Save Service"}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary px-4"
                      onClick={cancelForm}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-3 p-md-4">
              <div className="mb-4">
                <h5 className="fw-bold mb-1">Salon Service Directory</h5>
                <p className="text-muted small mb-0">
                  All services currently registered in your salon.
                </p>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-3">Service</th>
                      <th>Description</th>
                      <th>Duration</th>
                      <th>Price</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <div className="spinner-border text-dark mb-2"></div>
                          <p className="text-muted mb-0">Loading services...</p>
                        </td>
                      </tr>
                    ) : services.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-scissors display-5 text-muted"></i>
                          <h6 className="fw-bold mt-3">No services found</h6>
                          <p className="text-muted small mb-0">
                            Add your first salon service to get started.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      services.map((service) => (
                        <tr key={service.id}>
                          <td>
                            <div className="fw-semibold">{service.name}</div>
                            <small className="text-muted">
                              Service #{service.id}
                            </small>
                          </td>

                          <td>
                            <span className="text-muted">
                              {service.description || "No description"}
                            </span>
                          </td>

                          <td>
                            <span className="badge bg-light text-dark border px-3 py-2">
                              <i className="bi bi-clock me-1"></i>
                              {service.duration} min
                            </span>
                          </td>

                          <td className="fw-bold">
                            ₱
                            {Number(service.price || 0).toLocaleString(
                              "en-PH",
                              { minimumFractionDigits: 2 }
                            )}
                          </td>

                          <td className="text-center">
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => editService(service)}
                              disabled={deletingId === service.id}
                              title="Edit service"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>

                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteService(service.id)}
                              disabled={deletingId === service.id}
                              title="Delete service"
                            >
                              {deletingId === service.id ? (
                                <span className="spinner-border spinner-border-sm"></span>
                              ) : (
                                <i className="bi bi-trash"></i>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 text-muted small">
                Showing {services.length} salon services.
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between flex-wrap gap-2 mt-4 text-muted small">
            <span>SalonEase Admin Panel</span>
            <span>Service Management</span>
          </div>
        </div>
      </main>
    </div>
  );
}
