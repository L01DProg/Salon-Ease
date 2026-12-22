import { useState } from "react";
import { useNavigate } from "react-router-dom";

const LOGIN_URL = "http://127.0.0.1:8000/api/v1/login";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : data.message;

        throw new Error(validationErrors || "Login failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.role === "Admin") {
        navigate("/admin");
      } else if (data.role === "Staff") {
        navigate("/staff");
      } else if (data.role === "Customer") {
        navigate("/home");
      } else {
        localStorage.clear();
        throw new Error("Invalid account role.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 bg-light d-flex align-items-center justify-content-center p-3">
      <div
        className="card border-0 shadow-lg rounded-4 overflow-hidden w-100"
        style={{ maxWidth: "1000px" }}
      >
        <div className="row g-0">
          <div className="col-md-6 bg-dark text-white position-relative">
            <div
              className="position-absolute top-0 start-0 p-4 p-lg-5"
              style={{ zIndex: 2 }}
            >
              <h1 className="display-5 fw-bold">SalonEase</h1>
              <p className="text-light">
                Beauty, elegance, and care in every visit.
              </p>
            </div>

            <img
              src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1000"
              alt="Salon interior"
              className="img-fluid w-100 h-100 object-fit-cover opacity-75"
              style={{ minHeight: "500px" }}
            />
          </div>

          <div className="col-md-6 bg-white d-flex align-items-center justify-content-center p-4 p-lg-5">
            <div className="w-100" style={{ maxWidth: "400px" }}>
              <div className="text-center mb-4">
                <div
                  className="bg-light text-secondary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{ width: "65px", height: "65px" }}
                >
                  <i className="bi bi-scissors fs-2"></i>
                </div>

                <h2 className="fw-bold text-dark">Welcome Back</h2>

                <p className="text-secondary">
                  Login to your SalonEase account
                </p>
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Email Address
                  </label>

                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <i className="bi bi-envelope"></i>
                    </span>

                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>

                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <i className="bi bi-lock"></i>
                    </span>

                    <input
                      type="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <span className="text-secondary small">
                  Don't have an account?
                </span>

                <button
                  type="button"
                  className="btn btn-link text-dark fw-bold text-decoration-none btn-sm"
                  onClick={() => navigate("/register")}
                >
                  Create Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
