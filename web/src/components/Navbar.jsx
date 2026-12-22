import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark sticky-top shadow"
      style={{ backgroundColor: "#111827" }}
    >
      <div className="container py-2">
        <Link className="navbar-brand fw-bold fs-4 text-white" to="/home">
          <i className="bi bi-flower1 me-2 text-primary"></i>
          SALON EASE
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
            <Link className="nav-link text-white" to="/home">
              Home
            </Link>

            <Link className="nav-link text-white" to="/services">
              Services
            </Link>

            {role === "Customer" && token && (
              <>
                <Link className="nav-link text-white" to="/booking">
                  Book Now
                </Link>

                <Link className="nav-link text-white" to="/my-appointments">
                  My Appointments
                </Link>
              </>
            )}

            {role === "Admin" && (
              <Link className="nav-link text-white" to="/admin">
                Dashboard
              </Link>
            )}

            {role === "Staff" && (
              <Link className="nav-link text-white" to="/staff">
                Dashboard
              </Link>
            )}

            {token ? (
              <button
                onClick={logout}
                className="btn btn-outline-light btn-sm px-3"
              >
                <i className="bi bi-box-arrow-right me-1"></i>
                Logout
              </button>
            ) : (
              <>
                <Link className="nav-link text-white" to="/login">
                  Login
                </Link>

                <Link to="/register" className="btn btn-primary btn-sm px-4">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
