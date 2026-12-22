import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar({ type = "admin" }) {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const adminLinks = [
    { path: "/admin", icon: "bi-grid", label: "Dashboard" },
    { path: "/admin/services", icon: "bi-scissors", label: "Services" },
    { path: "/admin/staff", icon: "bi-people", label: "Staff" },
    {
      path: "/admin/customers",
      icon: "bi-person-lines-fill",
      label: "Customers",
    },
    {
      path: "/admin/appointments",
      icon: "bi-calendar-check",
      label: "Appointments",
    },
    { path: "/admin/schedules", icon: "bi-clock", label: "Schedules" },
  ];

  const staffLinks = [
    { path: "/staff", icon: "bi-grid", label: "Dashboard" },
    {
      path: "/staff/appointments",
      icon: "bi-calendar-check",
      label: "Appointments",
    },
  ];

  const links = type === "staff" ? staffLinks : adminLinks;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <>
      {!collapsed && (
        <aside
          className="bg-dark text-white position-fixed top-0 start-0 vh-100 d-flex flex-column p-3"
          style={{
            width: "260px",
            zIndex: 1040,
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-4 px-2">
            <div>
              <h4 className="fw-bold mb-0">Salon Ease</h4>
              <small className="text-secondary">Salon Management</small>
            </div>

            <button
              className="btn btn-sm btn-outline-light"
              onClick={() => setCollapsed(true)}
              title="Hide sidebar"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
          </div>

          <div className="mb-3 px-2">
            <small className="text-uppercase text-secondary fw-bold">
              {type} Menu
            </small>
          </div>

          <nav className="nav flex-column gap-2">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/admin" || link.path === "/staff"}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-3 px-3 py-3 rounded-3 ${
                    isActive ? "bg-white text-dark fw-bold" : "text-white"
                  }`
                }
              >
                <i className={`bi ${link.icon} fs-5`}></i>
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto">
            <hr className="border-secondary" />

            <button
              onClick={handleLogout}
              className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2 py-2"
            >
              <i className="bi bi-box-arrow-left"></i>
              Logout
            </button>
          </div>
        </aside>
      )}

      {collapsed && (
        <button
          className="btn btn-dark position-fixed top-0 start-0 m-2 shadow"
          style={{ zIndex: 1050 }}
          onClick={() => setCollapsed(false)}
          title="Show sidebar"
        >
          <i className="bi bi-list fs-5"></i>
        </button>
      )}
    </>
  );
}
