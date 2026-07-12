import { NavLink } from "react-router-dom";

export default function Navbar({ state, dispatch, logout }) {
  const links = [
    ["/", "Home"], ["/services", "Our Services"], ["/plan-function", "Plan a Function"],
    ["/ticketed-events", "Ticketed Events"], ["/dashboard", "My Requests"],
    ["/organizer/events/new", "Publish Event"], ["/contact", "Contact"],
  ];
  const user = state.currentUser;
  const canHost = ["organizer", "admin"].includes(user?.role);

  return (
    <nav className="nav-shell py-2" aria-label="Main navigation">
      <div className="container d-flex align-items-center justify-content-between flex-wrap gap-2">
        <NavLink to="/" className="nav-brand">Event<span>Sphere</span></NavLink>
        <div className="d-flex align-items-center flex-wrap gap-1">
          {links.filter(([path]) => path !== "/dashboard" || user).filter(([path]) => path !== "/organizer/events/new" || canHost).map(([path, label]) => (
            <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}>
              {label}
            </NavLink>
          ))}
          {user ? (
            <div className="d-flex align-items-center gap-2 ms-2">
              <NavLink className="user-chip" to="/dashboard">
                <span className="user-avatar">{user.name?.charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.name?.split(" ")[0]}</span>
              </NavLink>
              <button className="btn-nav-outline" onClick={logout}>Logout</button>
            </div>
          ) : (
            <button className="btn-nav ms-2" onClick={() => dispatch({ type: "OPEN_MODAL", payload: "auth" })}>Sign In</button>
          )}
        </div>
      </div>
    </nav>
  );
}
