import { useCallback, useEffect, useReducer } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./navbar.jsx";
import Footer from "./footer.jsx";
import AuthModal from "./authmodel.jsx";
import BookingModal from "./bookingmodel.jsx";
import { HomePage, EventsPage, DashboardPage, CreatePage, ContactPage } from "./pages.jsx";
import { PlanFunctionPage, ServicesPage } from "./functionpages.jsx";
import { api } from "./services/api.js";
import { appReducer, INIT_STATE } from "./store.js";
import "./App.css";

const paths = { home: "/", services:"/services", plan:"/plan-function", events: "/ticketed-events", dashboard: "/dashboard", create: "/organizer/events/new", contact: "/contact" };

export default function App() {
  const [state, dispatch] = useReducer(appReducer, { ...INIT_STATE, mode: api.mode });
  const navigate = useNavigate();
  const location = useLocation();

  const toast = useCallback(message => dispatch({ type: "SHOW_TOAST", payload: message }), []);
  const go = page => navigate(paths[page] || page);

  const refresh = useCallback(async () => {
    try {
      const currentUser = await api.getSession();
      const [events, bookings, enquiries, users] = await Promise.all([
        api.getEvents(), api.getBookings(currentUser), api.getFunctionEnquiries(currentUser), api.getUsers(currentUser),
      ]);
      dispatch({ type: "HYDRATE", payload: { currentUser, events, bookings, enquiries, users, mode: api.mode } });
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      toast(error.message || "Could not load EventSphere.");
    }
  }, [toast]);

  useEffect(() => {
    refresh();
    return api.onAuthChange(refresh);
  }, [refresh]);

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = setTimeout(() => dispatch({ type: "HIDE_TOAST" }), 3500);
    return () => clearTimeout(timer);
  }, [state.toast]);

  async function logout() {
    try {
      await api.signOut();
      dispatch({ type: "LOGOUT" });
      go("home");
      toast("You have been signed out.");
    } catch (error) { toast(error.message); }
  }

  const pageProps = { state, dispatch, toast, go, api, refresh };
  const organizer = ["organizer", "admin"].includes(state.currentUser?.role);

  return (
    <>
      <Navbar state={state} dispatch={dispatch} logout={logout} />
      {state.mode === "demo" && (
        <div className="demo-banner" role="status">
          Portfolio demo mode — data is saved in this browser. Add Supabase credentials for production.
        </div>
      )}
      <main>
        {state.loading ? <div className="loading-page">Loading EventSphere…</div> : (
          <Routes>
            <Route path="/" element={<HomePage {...pageProps} />} />
            <Route path="/services" element={<ServicesPage {...pageProps} />} />
            <Route path="/plan-function" element={<PlanFunctionPage {...pageProps} />} />
            <Route path="/ticketed-events" element={<EventsPage {...pageProps} />} />
            <Route path="/events" element={<Navigate to="/ticketed-events" replace />} />
            <Route path="/dashboard" element={state.currentUser ? <DashboardPage {...pageProps} /> : <Navigate to="/" replace />} />
            <Route path="/organizer/events/new" element={organizer ? <CreatePage {...pageProps} /> : <Navigate to="/ticketed-events" replace />} />
            <Route path="/contact" element={<ContactPage {...pageProps} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
      <Footer />
      {state.modal === "auth" && <AuthModal {...pageProps} />}
      {state.modal?.id && <BookingModal {...pageProps} />}
      {state.toast && <div className="toast-bar" role="status">✓ {state.toast}</div>}
      <span className="visually-hidden">Current path: {location.pathname}</span>
    </>
  );
}
