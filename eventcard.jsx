// ============================================================
//  components/EventCard.jsx
// ============================================================

import { fmtDate } from "./utils.js";
import { EVENT_IMAGES } from "./data.js";

export default function EventCard({ ev, dispatch, state }) {
  const pct = Math.min(100, Math.round((ev.booked / ev.seats) * 100));
  const soldOut = ev.booked >= ev.seats;

  function handleBook() {
    if (!state.currentUser) {
      // Not logged in → open auth modal
      dispatch({ type: "OPEN_MODAL", payload: "auth" });
    } else {
      // Logged in → open booking modal with this event
      dispatch({ type: "OPEN_MODAL", payload: ev });
    }
  }

  return (
    <div className="ev-card d-flex flex-column">

      {/* Emoji banner */}
      <div
        className="ev-card-img"
      >
        <img src={ev.image || EVENT_IMAGES[ev.category] || "/images/events/concert.jpg"} alt={`${ev.title} event`} loading="lazy" />
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">

        {/* Badges */}
        <div className="d-flex align-items-center gap-2 mb-2">
          <span className={`ev-badge ${ev.badge}`}>{ev.category}</span>
          {pct >= 80 && <span className="ev-badge badge-rose">Almost Full</span>}
        </div>

        {/* Title & meta */}
        <div className="ev-title mb-1">{ev.title}</div>
        <div className="ev-meta mb-2">
          <span>📅 {fmtDate(ev.date)}</span>
          <span>⏰ {ev.time}</span>
          <div className="mt-1">📍 {ev.location}</div>
        </div>

        {/* Description */}
        <p style={{ fontSize:".8rem", color:"var(--muted)", lineHeight:1.6, flexGrow:1, marginBottom:"1rem" }}>
          {ev.desc}
        </p>

        {/* Capacity progress bar */}
        <div className="mb-3">
          <div className="d-flex justify-content-between mb-1" style={{ fontSize:".72rem", color:"var(--muted)" }}>
            <span>{ev.booked} booked</span>
            <span>{ev.seats - ev.booked} left</span>
          </div>
          <div style={{ height:4, background:"#eee", borderRadius:9 }}>
            <div style={{ width:`${pct}%`, height:"100%", background:"var(--violet)", borderRadius:9 }} />
          </div>
        </div>

        {/* Price + Book button */}
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <div className="ev-price">
              {ev.price === 0 ? "Free" : `₹${ev.price.toLocaleString()}`}
            </div>
            {ev.price > 0 && (
              <small style={{ fontSize:".72rem", color:"var(--muted)" }}>per ticket</small>
            )}
          </div>
          <button className="btn-book" onClick={handleBook} disabled={soldOut}>
            {soldOut ? "Sold Out" : state.currentUser ? "Book Now" : "Sign In to Book"}
          </button>
        </div>

      </div>
    </div>
  );
}
