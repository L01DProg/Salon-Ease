import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000/api/v1";

export default function ScheduleAppointment() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const bookingDetails = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("bookingDetails") || "{}");
    } catch {
      return {};
    }
  }, []);

  const rawBookingType =
    bookingDetails.booking_type || bookingDetails.location_type || "In-Salon";

  const bookingType =
    rawBookingType.toLowerCase().replace(/\s+/g, "-") === "home-service"
      ? "Home-Service"
      : "In-Salon";

  const isHomeService = bookingType === "Home-Service";

  const addressDetails = bookingDetails.address || {};

  const formattedAddress =
    typeof addressDetails === "string"
      ? addressDetails
      : [
          addressDetails.building,
          addressDetails.description,
          addressDetails.postalCode
            ? `Postal Code: ${addressDetails.postalCode}`
            : null,
        ]
          .filter(Boolean)
          .join(", ");

  const serviceAreaId = Number(
    bookingDetails.service_area_id || bookingDetails.serviceAreaId || 0
  );

  const postalCode =
    typeof addressDetails === "object"
      ? addressDetails.postalCode || addressDetails.postal_code || ""
      : bookingDetails.postal_code || "";

  const homeServiceValid =
    !isHomeService ||
    (Boolean(
      typeof addressDetails === "object" && addressDetails.building?.trim()
    ) &&
      Boolean(String(postalCode).trim()) &&
      Number.isInteger(serviceAreaId) &&
      serviceAreaId > 0);

  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date();

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const headers = useMemo(
    () => ({
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const getErrorMessage = (data) => {
    if (data?.errors) {
      return Object.values(data.errors).flat().join(" ");
    }

    return data?.message || "Something went wrong.";
  };

  const readResponse = async (response) => {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(getErrorMessage(data));
    }

    return data;
  };

  const fetchInitialData = useCallback(async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setInitialLoading(true);
      setError("");

      const [serviceResponse, staffResponse] = await Promise.all([
        fetch(`${API_URL}/services`, { headers }),
        fetch(`${API_URL}/staff`, { headers }),
      ]);

      const serviceData = await readResponse(serviceResponse);
      const staffData = await readResponse(staffResponse);

      const serviceList = Array.isArray(serviceData)
        ? serviceData
        : serviceData.data || serviceData.services || [];

      const staffList = Array.isArray(staffData)
        ? staffData
        : staffData.data || staffData.staff || [];

      setServices(serviceList);
      setStaff(staffList);

      const savedServices = JSON.parse(
        localStorage.getItem("selectedServices") || "[]"
      );

      if (Array.isArray(savedServices) && savedServices.length > 0) {
        setSelectedServices(
          savedServices
            .map((item) => Number(typeof item === "object" ? item.id : item))
            .filter(Number.isFinite)
        );
      }
    } catch (err) {
      setError(err.message || "Unable to load booking information.");
    } finally {
      setInitialLoading(false);
    }
  }, [headers, navigate, token]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const toggleService = (serviceId) => {
    setSelectedServices((previous) => {
      const updated = previous.includes(serviceId)
        ? previous.filter((id) => id !== serviceId)
        : [...previous, serviceId];

      localStorage.setItem("selectedServices", JSON.stringify(updated));

      return updated;
    });

    setSelectedTime("");
  };

  const selectedServiceObjects = services.filter((service) =>
    selectedServices.includes(Number(service.id))
  );

  const totalPrice = selectedServiceObjects.reduce(
    (total, service) => total + Number(service.price || 0),
    0
  );

  const totalDuration = selectedServiceObjects.reduce(
    (total, service) => total + Number(service.duration || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Not selected";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const fetchAvailability = useCallback(async () => {
    if (!selectedDate || selectedServices.length === 0 || totalDuration <= 0) {
      setAvailableSlots([]);
      setSelectedTime("");
      return;
    }

    if (!homeServiceValid) {
      setAvailableSlots([]);
      setSelectedTime("");
      setError(
        "Your Home-Service address or service area is incomplete. Please go back and select a valid service area."
      );
      return;
    }

    try {
      setSlotsLoading(true);
      setError("");
      setSelectedTime("");

      const params = new URLSearchParams({
        date: selectedDate,
        duration: String(totalDuration),
        booking_type: bookingType,
      });

      if (selectedStaff) {
        params.append("staff_id", selectedStaff);
      }

      if (isHomeService) {
        params.append("service_area_id", String(serviceAreaId));
        params.append("postal_code", String(postalCode));
      }

      const response = await fetch(
        `${API_URL}/availability?${params.toString()}`,
        { headers }
      );

      const data = await readResponse(response);

      const slots = Array.isArray(data)
        ? data
        : data.available_slots || data.slots || data.data || [];

      setAvailableSlots(slots);
    } catch (err) {
      setAvailableSlots([]);
      setError(err.message || "Unable to load available time slots.");
    } finally {
      setSlotsLoading(false);
    }
  }, [
    selectedDate,
    selectedServices,
    selectedStaff,
    totalDuration,
    bookingType,
    headers,
    homeServiceValid,
    isHomeService,
    serviceAreaId,
    postalCode,
  ]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleBooking = async () => {
    setError("");

    if (selectedServices.length === 0) {
      setError("Please select at least one service.");
      return;
    }

    if (!selectedDate || !selectedTime) {
      setError("Please select your appointment date and time.");
      return;
    }

    if (isHomeService && !homeServiceValid) {
      setError(
        "Home-Service requires a complete address, postal code, and valid service area. Please go back and update your booking details."
      );
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        service_ids: selectedServices,
        staff_id: selectedStaff ? Number(selectedStaff) : null,
        appointment_date: selectedDate,
        start_time: selectedTime,
        booking_type: bookingType,
        address: isHomeService ? formattedAddress : null,
        postal_code: isHomeService ? String(postalCode) : null,
        service_area_id: isHomeService ? serviceAreaId : null,
        notes: bookingDetails.notes || null,
      };

      console.log("Booking Details:", bookingDetails);
      console.log("Service Area ID:", serviceAreaId);
      console.log("Appointment Payload:", payload);

      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await readResponse(response);

      const appointment = data.appointment || data.data || data;

      localStorage.setItem("confirmedAppointment", JSON.stringify(appointment));

      localStorage.removeItem("selectedServices");
      localStorage.removeItem("bookingDetails");

      navigate("/booking/confirm", {
        state: { appointment },
      });
    } catch (err) {
      setError(err.message || "Unable to create appointment.");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-dark"></div>
          <p className="mt-2">Loading booking information...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-vh-100 py-4"
      style={{
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.90), rgba(255,255,255,0.94)),
          url("https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1920")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="container">
        <div className="text-center mb-4">
          <h2 className="fw-bold">
            <i className="bi bi-scissors me-2"></i>
            Salon Ease
          </h2>
          <h3 className="fw-bold">Schedule Your Appointment</h3>
          <p className="text-secondary">
            Select your services, preferred stylist, date and time.
          </p>
        </div>

        <div
          className="card border-0 shadow-lg rounded-4 mx-auto"
          style={{ maxWidth: "1100px" }}
        >
          <div className="card-body p-4 p-md-5">
            {error && (
              <div className="alert alert-danger alert-dismissible">
                {error}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setError("")}
                ></button>
              </div>
            )}

            <div className="row g-4">
              <div className="col-lg-7">
                <h5 className="fw-bold mb-3">
                  <i className="bi bi-stars me-2"></i>
                  Select Services
                </h5>

                {services.length === 0 ? (
                  <div className="alert alert-info">
                    No services are currently available.
                  </div>
                ) : (
                  <div className="border rounded-3 p-3 mb-4 bg-white">
                    {services.map((service) => (
                      <label
                        key={service.id}
                        className="d-flex justify-content-between align-items-center border-bottom py-3 gap-2"
                        style={{ cursor: "pointer" }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={selectedServices.includes(
                              Number(service.id)
                            )}
                            onChange={() => toggleService(Number(service.id))}
                          />
                          <div>
                            <div className="fw-semibold">{service.name}</div>
                            <small className="text-secondary">
                              {service.duration} minutes
                            </small>
                          </div>
                        </div>

                        <strong>
                          ₱{Number(service.price || 0).toLocaleString()}
                        </strong>
                      </label>
                    ))}
                  </div>
                )}

                <h5 className="fw-bold mb-3">
                  <i className="bi bi-person-badge me-2"></i>
                  Preferred Staff
                </h5>

                <select
                  className="form-select mb-4"
                  value={selectedStaff}
                  onChange={(e) => {
                    setSelectedStaff(e.target.value);
                    setSelectedTime("");
                  }}
                >
                  <option value="">Any Available Staff</option>

                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name || member.username}
                    </option>
                  ))}
                </select>

                <h5 className="fw-bold mb-3">
                  <i className="bi bi-calendar3 me-2"></i>
                  Appointment Date
                </h5>

                <input
                  type="date"
                  className="form-control form-control-lg mb-4"
                  min={todayString}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedTime("");
                  }}
                />

                <h5 className="fw-bold mb-3">
                  <i className="bi bi-clock me-2"></i>
                  Available Time Slots
                </h5>

                {!selectedDate || selectedServices.length === 0 ? (
                  <div className="alert alert-info">
                    Select your services and appointment date to view available
                    times.
                  </div>
                ) : slotsLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-dark"></div>
                    <p className="small text-secondary mt-2">
                      Checking availability...
                    </p>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="alert alert-warning">
                    No available time slots for this selection.
                  </div>
                ) : (
                  <div className="row g-2">
                    {availableSlots.map((slot, index) => {
                      const time =
                        typeof slot === "string"
                          ? slot
                          : slot.start_time || slot.time;

                      const available =
                        typeof slot === "string"
                          ? true
                          : slot.available !== false;

                      return (
                        <div
                          className="col-4 col-md-3"
                          key={`${time}-${index}`}
                        >
                          <button
                            type="button"
                            disabled={!available}
                            className={`btn w-100 ${
                              selectedTime === time
                                ? "btn-dark"
                                : "btn-outline-secondary"
                            }`}
                            onClick={() => setSelectedTime(time)}
                          >
                            <small>{time}</small>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="col-lg-5">
                <div
                  className="rounded-4 p-4 h-100"
                  style={{ backgroundColor: "#f3f0eb" }}
                >
                  <h5 className="fw-bold mb-4">
                    <i className="bi bi-receipt me-2"></i>
                    Booking Summary
                  </h5>

                  <div className="mb-3">
                    <small className="text-secondary">Customer</small>
                    <h6 className="fw-semibold mt-1">
                      {user.name || user.username || "Customer"}
                    </h6>
                    <p className="small text-secondary mb-0">
                      {user.email || ""}
                    </p>
                  </div>

                  <hr />

                  <div className="mb-3">
                    <small className="text-secondary">Booking Type</small>
                    <p className="fw-semibold mb-0">{bookingType}</p>

                    {isHomeService && (
                      <>
                        <p className="small text-secondary mt-2 mb-1">
                          Home-Service Address
                        </p>
                        <p className="small mb-1">
                          {formattedAddress || "No address provided"}
                        </p>

                        <p className="small text-secondary mb-0">
                          Service Area ID: {serviceAreaId || "Not selected"}
                        </p>

                        {!homeServiceValid && (
                          <div className="alert alert-danger small mt-2 mb-0">
                            Your Home-Service details are incomplete. Please go
                            back and select a valid service area.
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <hr />

                  <div className="mb-3">
                    <small className="text-secondary">Selected Services</small>

                    {selectedServiceObjects.length === 0 ? (
                      <p className="small text-secondary mt-2">
                        No services selected.
                      </p>
                    ) : (
                      selectedServiceObjects.map((service) => (
                        <div
                          key={service.id}
                          className="d-flex justify-content-between gap-2 mt-2"
                        >
                          <span className="small">{service.name}</span>
                          <strong className="small">
                            ₱{Number(service.price || 0).toLocaleString()}
                          </strong>
                        </div>
                      ))
                    )}
                  </div>

                  <hr />

                  <div className="mb-3">
                    <small className="text-secondary">Appointment</small>
                    <p className="fw-semibold mt-2 mb-1">
                      {formatDate(selectedDate)}
                    </p>
                    <p className="small mb-1">
                      {selectedTime || "No time selected"}
                    </p>
                    <p className="small text-secondary">
                      {staff.find(
                        (item) => String(item.id) === String(selectedStaff)
                      )?.name ||
                        staff.find(
                          (item) => String(item.id) === String(selectedStaff)
                        )?.username ||
                        "Any Available Staff"}
                    </p>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-secondary">Service Duration</span>
                    <strong>{totalDuration} minutes</strong>
                  </div>

                  {isHomeService && (
                    <div className="alert alert-info small mt-3 mb-0">
                      <strong>Travel Buffer</strong>
                      <p className="mb-0 mt-1">
                        An additional 30 minutes before and 30 minutes after the
                        service is reserved for staff travel.
                      </p>
                    </div>
                  )}

                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <h5 className="fw-bold">Total</h5>
                    <h4 className="fw-bold">₱{totalPrice.toLocaleString()}</h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between mt-5">
              <button
                className="btn btn-outline-dark px-4"
                onClick={() => navigate("/booking")}
                disabled={loading}
              >
                <i className="bi bi-arrow-left me-2"></i>
                BACK
              </button>

              <button
                className="btn btn-dark px-4"
                onClick={handleBooking}
                disabled={
                  loading ||
                  slotsLoading ||
                  selectedServices.length === 0 ||
                  !selectedDate ||
                  !selectedTime ||
                  !homeServiceValid
                }
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    Confirm Appointment
                    <i className="bi bi-arrow-right ms-2"></i>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-4 text-secondary small">
          © {new Date().getFullYear()} Salon Ease. All Rights Reserved.
        </div>
      </div>
    </div>
  );
}
