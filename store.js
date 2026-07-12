// ============================================================
//  store.js — App-wide state (useReducer) for EventSphere
// ============================================================

import { SEED_EVENTS } from "./data.js";

// ── Initial State ────────────────────────────────────────────
export const INIT_STATE = {
  page:        "home",
  modal:       null,
  toast:       null,
  currentUser: null,
  users:       [],
  events:      SEED_EVENTS,
  bookings:    [],          // starts empty — only real bookings appear
  enquiries:   [],
  filter:      "All",
  search:      "",
  dashTab:     "enquiries",
  loading:     true,
  mode:        "demo",
};

// ── Reducer ──────────────────────────────────────────────────
export function appReducer(state, action) {
  switch (action.type) {

    case "SET_PAGE":
      return { ...state, page: action.payload, modal: null };

    case "OPEN_MODAL":
      return { ...state, modal: action.payload };

    case "CLOSE_MODAL":
      return { ...state, modal: null };

    case "LOGIN":
      return { ...state, currentUser: action.payload, modal: null };

    case "HYDRATE":
      return { ...state, ...action.payload, loading: false };

    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "LOGOUT":
      return { ...state, currentUser: null };

    case "REGISTER_USER":
      return {
        ...state,
        users:       [...state.users, action.payload],
        currentUser: action.payload,
        modal:       null,
      };

    case "ADD_BOOKING":
      return {
        ...state,
        bookings: [action.payload, ...state.bookings],
        events: state.events.map(event => event.id === action.payload.eventId
          ? { ...event, booked: event.booked + action.payload.tickets }
          : event),
      };

    case "CANCEL_BOOKING":
      return {
        ...state,
        bookings: state.bookings.map(b =>
          b.id === action.payload ? { ...b, status: "Cancelled" } : b
        ),
        events: state.events.map(event => {
          const booking = state.bookings.find(item => item.id === action.payload);
          return booking && booking.eventId === event.id
            ? { ...event, booked: Math.max(0, event.booked - booking.tickets) }
            : event;
        }),
      };

    case "ADD_EVENT":
      return { ...state, events: [...state.events, action.payload] };

    case "SHOW_TOAST":
      return { ...state, toast: action.payload };

    case "HIDE_TOAST":
      return { ...state, toast: null };

    case "SET_FILTER":
      return { ...state, filter: action.payload };

    case "SET_SEARCH":
      return { ...state, search: action.payload };

    case "SET_DASH_TAB":
      return { ...state, dashTab: action.payload };

    default:
      return state;
  }
}
