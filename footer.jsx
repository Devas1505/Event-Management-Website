import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer-shell">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-6">
            <div className="footer-brand">Event<span>Sphere</span></div>
            <p className="footer-text">Custom weddings, celebrations, and corporate functions planned around your requirements—plus selected ticketed events.</p>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="footer-head">Explore</div>
            <Link className="footer-link" to="/">Home</Link>
            <Link className="footer-link" to="/services">Function services</Link>
            <Link className="footer-link" to="/plan-function">Plan a function</Link>
            <Link className="footer-link" to="/ticketed-events">Ticketed events</Link>
            <Link className="footer-link" to="/contact">Contact</Link>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="footer-head">Account</div>
            <Link className="footer-link" to="/dashboard">My requests & tickets</Link>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} EventSphere. Built as a full-stack portfolio project.</div>
      </div>
    </footer>
  );
}
