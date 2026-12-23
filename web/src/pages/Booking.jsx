import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000/api/v1";

export default function Booking() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [locationType, setLocationType] = useState("In-Salon");

  const [address, setAddress] = useState({
    building: "",
    postalCode: "",
    description: "",
  });

  const [serviceAreaId, setServiceAreaId] = useState("");
  const [areas, setAreas] = useState([]);
  const [areasLoading, setAreasLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAreas = useCallback(async () => {
    try {
      setAreasLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/service-areas`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      const areaList = Array.isArray(data)
        ? data
        : data.service_areas || data.areas || data.data || [];

      setAreas(
        areaList.map((area) => ({
          id: area.id,
          area_name: area.area_name,
          city: area.city,
        }))
      );
    } catch (err) {
      console.error("Service Area Error:", err);
      setError(err.message || "Unable to load service areas.");
      setAreas([]);
    } finally {
      setAreasLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (locationType === "Home-Service") {
      fetchAreas();
    }
  }, [locationType, fetchAreas]);

  const handleAddressChange = (e) => {
    setAddress((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleNext = () => {
    setError("");

    if (locationType === "Home-Service") {
      if (!address.building.trim() || !address.postalCode.trim()) {
        setError("Please complete your home address.");
        return;
      }

      if (!serviceAreaId) {
        setError("Please select a service area.");
        return;
      }
    }

    const selectedArea = areas.find(
      (area) => String(area.id) === String(serviceAreaId)
    );

    const bookingDetails = {
      booking_type: locationType,
      location_type: locationType,
      service_area_id:
        locationType === "Home-Service" ? Number(serviceAreaId) : null,
      address:
        locationType === "Home-Service"
          ? {
              building: address.building.trim(),
              postalCode: address.postalCode.trim(),
              description: address.description.trim(),
            }
          : null,
      service_area: locationType === "Home-Service" ? selectedArea : null,
    };

    localStorage.setItem("bookingDetails", JSON.stringify(bookingDetails));

    navigate("/booking/schedule");
  };

  return (
    <div
      className="min-vh-100 py-4"
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(255,255,255,0.88),
            rgba(255,255,255,0.92)
          ),
          url("https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1920")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="container">
        <div
          className="card border-0 shadow-lg rounded-3 mx-auto"
          style={{ maxWidth: "1000px", minHeight: "650px" }}
        >
          <div className="card-body p-4 p-md-5">
            <h4 className="fw-semibold mb-4">Booking Details</h4>

            <div className="row g-4">
              <div className="col-lg-7">
                <h6 className="mb-3">Service Location Type:</h6>

                <div className="ps-3 mb-4">
                  <div className="form-check mb-2">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="locationType"
                      id="inSalon"
                      value="In-Salon"
                      checked={locationType === "In-Salon"}
                      onChange={(e) => {
                        setLocationType(e.target.value);
                        setError("");
                      }}
                    />
                    <label className="form-check-label" htmlFor="inSalon">
                      In-Salon Appointment
                    </label>
                  </div>

                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="locationType"
                      id="homeService"
                      value="Home-Service"
                      checked={locationType === "Home-Service"}
                      onChange={(e) => {
                        setLocationType(e.target.value);
                        setError("");
                      }}
                    />
                    <label className="form-check-label" htmlFor="homeService">
                      Home-service Request
                    </label>
                  </div>
                </div>

                <div className="mb-4">
                  <h6 className="mb-3">Home Service Address Details:</h6>

                  {locationType === "Home-Service" ? (
                    <div className="bg-light p-3 rounded-3 border">
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">
                          Address
                        </label>
                        <input
                          type="text"
                          name="building"
                          className="form-control"
                          placeholder="Building No. / Street"
                          value={address.building}
                          onChange={handleAddressChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-semibold">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          name="postalCode"
                          className="form-control"
                          placeholder="Enter postal code"
                          value={address.postalCode}
                          onChange={handleAddressChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-semibold">
                          Service Area
                        </label>

                        <select
                          className="form-select"
                          value={serviceAreaId}
                          onChange={(e) => setServiceAreaId(e.target.value)}
                          required
                          disabled={areasLoading || areas.length === 0}
                        >
                          <option value="">
                            {areasLoading
                              ? "Loading service areas..."
                              : "Select Service Area"}
                          </option>

                          {areas.map((area) => (
                            <option key={area.id} value={area.id}>
                              {area.area_name}, {area.city}
                            </option>
                          ))}
                        </select>

                        {!areasLoading && !error && areas.length === 0 && (
                          <small className="text-danger">
                            No service areas found. Please contact the salon.
                          </small>
                        )}
                      </div>

                      <div>
                        <label className="form-label small fw-semibold">
                          Other Description
                        </label>
                        <textarea
                          name="description"
                          className="form-control"
                          rows="3"
                          placeholder="Landmark or additional directions"
                          value={address.description}
                          onChange={handleAddressChange}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="bg-light rounded-3 p-4 text-center text-secondary">
                      <i className="bi bi-shop fs-2 mb-2"></i>
                      <p className="mb-0 small">
                        You selected an in-salon appointment. No home address is
                        required.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-5">
                <h6 className="mb-3">Summary:</h6>

                <div
                  className="rounded-3 p-4 mb-3"
                  style={{
                    backgroundColor: "#e9edef",
                    minHeight: "180px",
                  }}
                >
                  <h6 className="fw-bold mb-3">Customer Information</h6>

                  <div className="small">
                    <p className="mb-2">
                      <strong>Name:</strong>{" "}
                      {user.name || user.username || "Not available"}
                    </p>

                    <p className="mb-2">
                      <strong>Email:</strong> {user.email || "Not available"}
                    </p>

                    <p className="mb-2">
                      <strong>Phone:</strong>{" "}
                      {user.phone_number || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="border rounded-3 p-3">
                  <h6 className="fw-bold mb-3">Booking Information</h6>

                  <p className="small mb-2">
                    <strong>Location:</strong>
                  </p>

                  <span className="badge bg-dark">{locationType}</span>

                  {locationType === "Home-Service" && (
                    <>
                      <p className="small mt-3 mb-1">
                        <strong>Address:</strong>{" "}
                        {address.building || "Not provided"}
                      </p>

                      <p className="small mb-1">
                        <strong>Postal Code:</strong>{" "}
                        {address.postalCode || "Not provided"}
                      </p>

                      <p className="small mb-2">
                        <strong>Service Area:</strong>{" "}
                        {areas.find(
                          (area) => String(area.id) === String(serviceAreaId)
                        )?.area_name || "Not selected"}
                      </p>

                      <p className="small text-secondary mt-3 mb-0">
                        A mandatory 30-minute travel buffer will apply before
                        and after your home-service appointment.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {error && <div className="alert alert-danger mt-3">{error}</div>}

            <div className="d-flex justify-content-between align-items-center mt-5">
              <button
                className="btn btn-outline-dark btn-sm px-4"
                onClick={() => navigate("/services")}
              >
                <i className="bi bi-arrow-left me-2"></i>
                BACK
              </button>

              <button
                className="btn btn-dark btn-sm px-4"
                onClick={handleNext}
                disabled={
                  locationType === "Home-Service" &&
                  (areasLoading || areas.length === 0)
                }
              >
                NEXT
                <i className="bi bi-arrow-right ms-2"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
