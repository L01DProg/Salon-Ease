import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Services() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("v1/services");
      const data = response.data;

      const serviceList = Array.isArray(data)
        ? data
        : data.services || data.data || [];

      setServices(serviceList);
    } catch (err) {
      console.error("Services error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load salon services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const groupedServices = services.reduce((groups, service) => {
    const category =
      service.category || service.category_name || "Available Services";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(service);

    return groups;
  }, {});

  const formatDuration = (duration) => {
    const minutes = Number(duration);

    if (!Number.isFinite(minutes) || minutes <= 0) {
      return "Not specified";
    }

    if (minutes < 60) {
      return `${minutes} minutes`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
      return `${hours} ${hours === 1 ? "hour" : "hours"}`;
    }

    return `${hours}h ${remainingMinutes}m`;
  };

  const formatPrice = (price) => {
    return `₱${Number(price || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <div
      className="min-vh-100 py-4"
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(255, 255, 255, 0.88),
            rgba(255, 255, 255, 0.93)
          ),
          url("https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1920")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="container">
        <div className="text-center mb-5">
          <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
            <i className="bi bi-scissors fs-3"></i>
            <h2 className="fw-bold mb-0">Salon Ease</h2>
          </div>

          <h3 className="fw-bold text-dark">Our Service Catalog</h3>

          <p className="text-secondary mb-0">
            Discover our beauty and wellness services.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center">
            <span>{error}</span>

            <button
              className="btn btn-outline-danger btn-sm"
              onClick={fetchServices}
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-dark"></div>
            <p className="text-secondary mt-3">Loading salon services...</p>
          </div>
        ) : services.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body text-center py-5">
              <i className="bi bi-scissors display-3 text-secondary"></i>
              <h5 className="fw-bold mt-3">No Services Available</h5>
              <p className="text-secondary">
                Our salon services will be displayed here once available.
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {Object.entries(groupedServices).map(
              ([category, categoryServices]) => (
                <div className="col-lg-6" key={category}>
                  <div className="card border-0 shadow rounded-4 h-100 overflow-hidden">
                    <div className="card-header border-0 py-3 px-4 bg-dark text-white">
                      <h5 className="fw-bold mb-0">
                        <i className="bi bi-stars me-2"></i>
                        {category}
                      </h5>
                    </div>

                    <div className="card-body p-0">
                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead className="table-light">
                            <tr className="small text-secondary">
                              <th className="ps-3 py-3">Service</th>
                              <th className="py-3">Duration</th>
                              <th className="py-3 pe-3 text-end">Price</th>
                            </tr>
                          </thead>

                          <tbody>
                            {categoryServices.map((service) => (
                              <tr key={service.id}>
                                <td className="ps-3 py-3">
                                  <span className="fw-semibold text-dark">
                                    {service.name}
                                  </span>

                                  {service.description && (
                                    <div className="small text-secondary mt-1">
                                      {service.description}
                                    </div>
                                  )}
                                </td>

                                <td className="text-secondary small">
                                  {formatDuration(service.duration)}
                                </td>

                                <td className="text-end pe-3 fw-bold text-dark">
                                  {formatPrice(service.price)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="card-footer bg-white border-0 py-3">
                      <small className="text-secondary">
                        {categoryServices.length} service(s) available
                      </small>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        <div className="d-flex justify-content-between align-items-center mt-5 pb-3">
          <button
            className="btn btn-outline-dark px-4"
            onClick={() => navigate("/home")}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back
          </button>

          <button
            className="btn btn-dark px-4"
            onClick={() => navigate("/booking")}
            disabled={loading || services.length === 0}
          >
            Next
            <i className="bi bi-arrow-right ms-2"></i>
          </button>
        </div>

        <div className="text-center text-secondary small">
          © {new Date().getFullYear()} Salon Ease. All Rights Reserved.
        </div>
      </div>
    </div>
  );
}
