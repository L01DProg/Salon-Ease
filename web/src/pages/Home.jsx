import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Home() {
  const features = [
    {
      icon: "bi-scissors",
      title: "Professional Services",
      description:
        "Enjoy quality beauty and hair services provided by experienced salon professionals.",
    },
    {
      icon: "bi-calendar-check",
      title: "Easy Appointment Booking",
      description:
        "Choose your preferred service, staff, and schedule with just a few clicks.",
    },
    {
      icon: "bi-house-heart",
      title: "Home Service Available",
      description:
        "Enjoy convenient beauty services without leaving the comfort of your home.",
    },
  ];

  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="container-fluid bg-white py-5">
        <div className="container py-lg-5">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="badge bg-primary rounded-pill px-3 py-2 mb-3">
                BEAUTY • CARE • CONFIDENCE
              </span>

              <h1
                className="display-2 fw-bold mb-4 text-dark"
                style={{ lineHeight: "1.1" }}
              >
                Your Beauty,
                <br />
                Our Passion.
              </h1>

              <p
                className="lead text-secondary mb-4"
                style={{ maxWidth: "520px" }}
              >
                Welcome to Salon Ease, where beauty meets comfort. Experience
                professional salon services, personalized care, and effortless
                appointment booking.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link
                  to="/services"
                  className="btn btn-primary btn-lg px-4 py-3"
                >
                  Explore Services
                  <i className="bi bi-arrow-right ms-2"></i>
                </Link>

                <Link
                  to="/booking"
                  className="btn btn-outline-dark btn-lg px-4 py-3"
                >
                  Book Now
                </Link>
              </div>

              <div className="d-flex gap-4 mt-5 flex-wrap">
                <div>
                  <h4 className="fw-bold mb-0 text-dark">Expert</h4>
                  <small className="text-muted">Salon Professionals</small>
                </div>

                <div className="border-start"></div>

                <div>
                  <h4 className="fw-bold mb-0 text-dark">Easy</h4>
                  <small className="text-muted">Online Booking</small>
                </div>

                <div className="border-start"></div>

                <div>
                  <h4 className="fw-bold mb-0 text-dark">Quality</h4>
                  <small className="text-muted">Beauty Care</small>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="position-relative">
                <img
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200"
                  className="img-fluid rounded-4 shadow-lg w-100"
                  alt="Salon interior"
                  style={{
                    height: "480px",
                    objectFit: "cover",
                  }}
                />

                <div className="position-absolute bottom-0 start-0 m-4 bg-white rounded-3 shadow p-3">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-heart-fill text-primary fs-4"></i>
                    <div>
                      <h6 className="fw-bold mb-0">Feel Beautiful</h6>
                      <small className="text-muted">
                        You deserve the best care.
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container-fluid bg-light py-5">
        <div className="container py-lg-4">
          <div className="text-center mb-5">
            <span className="text-primary fw-bold small">WHY CHOOSE US</span>

            <h2 className="fw-bold text-dark mt-2">
              The Salon Ease Experience
            </h2>

            <p className="text-muted mx-auto" style={{ maxWidth: "550px" }}>
              Everything you need for a relaxing and convenient salon
              experience.
            </p>
          </div>

          <div className="row g-4">
            {features.map((item, index) => (
              <div className="col-md-4" key={index}>
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100 text-center">
                  <div
                    className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: "75px", height: "75px" }}
                  >
                    <i className={`bi ${item.icon} fs-2 text-primary`}></i>
                  </div>

                  <h5 className="fw-bold text-dark">{item.title}</h5>

                  <p className="text-muted mb-0">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="container-fluid bg-white py-5">
        <div className="container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1000"
                alt="Salon beauty treatment"
                className="img-fluid rounded-4 shadow w-100"
                style={{ height: "380px", objectFit: "cover" }}
              />
            </div>

            <div className="col-lg-6">
              <span className="text-primary fw-bold small">
                ABOUT SALON EASE
              </span>

              <h2 className="fw-bold display-6 text-dark mt-3 mb-4">
                A Little Time for Yourself Makes a Big Difference.
              </h2>

              <p className="text-secondary">
                At Salon Ease, we believe that everyone deserves to feel
                confident and beautiful. Our goal is to provide a comfortable
                salon experience with services that fit your needs and
                lifestyle.
              </p>

              <p className="text-secondary">
                From hair care to nail treatments, we're here to help you look
                and feel your best.
              </p>

              <Link to="/services" className="btn btn-primary px-4 py-3 mt-2">
                Discover Our Services
                <i className="bi bi-arrow-right ms-2"></i>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="container-fluid bg-dark text-white text-center py-5">
        <div className="container py-4">
          <i className="bi bi-stars display-4 text-primary mb-3 d-block"></i>

          <h2 className="fw-bold display-6">Ready for a New Look?</h2>

          <p
            className="text-white-50 mb-4 mx-auto"
            style={{ maxWidth: "550px" }}
          >
            Your beauty journey starts here. Book your appointment today and let
            us take care of the rest.
          </p>

          <Link to="/booking" className="btn btn-primary btn-lg px-5 py-3">
            Book Your Appointment
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white">
        <div className="container py-4">
          <div className="row align-items-center gy-3">
            <div className="col-md-6 text-center text-md-start">
              <h5 className="fw-bold mb-1">SALON EASE</h5>
              <small className="text-white-50">
                Beauty, comfort, and confidence.
              </small>
            </div>

            <div className="col-md-6 text-center text-md-end">
              <Link
                to="/services"
                className="text-decoration-none text-white-50 me-3"
              >
                Services
              </Link>

              <Link
                to="/booking"
                className="text-decoration-none text-white-50"
              >
                Book Appointment
              </Link>
            </div>
          </div>

          <hr className="border-secondary my-3" />

          <p className="text-center text-white-50 small mb-0">
            © {new Date().getFullYear()} Salon Ease. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
