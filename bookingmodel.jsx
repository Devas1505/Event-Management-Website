import { useState } from "react";
import { fmtDate } from "./utils.js";

export default function BookingModal({ state, dispatch, toast, api, refresh }) {
  const event = state.modal;
  const available = Math.max(0, event.seats - event.booked);
  const limit = Math.min(5, available);
  const [tickets, setTickets] = useState(1);
  const [chooseQuantity, setChooseQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const close = () => dispatch({ type: "CLOSE_MODAL" });

  function handleQuantityChoice(choice) {
    setChooseQuantity(choice);
    if (choice === "no") setTickets(1);
  }

  async function confirm() {
    setSubmitting(true); setError("");
    try {
      const booking = await api.createBooking(event, tickets, state.currentUser);
      dispatch({ type: "ADD_BOOKING", payload: booking });
      await refresh();
      close();
      toast(`Booking confirmed! ID: ${booking.id}`);
    } catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && close()}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <div className="modal-head d-flex justify-content-between align-items-start"><div><h4 id="booking-title">{event.title}</h4><p>📅 {fmtDate(event.date)} · {event.time} · 📍 {event.location}</p></div><button className="modal-close" onClick={close} aria-label="Close">✕</button></div>
        <div className="modal-body-inner">
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label-custom">Name</label><div className="form-ctrl read-only">{state.currentUser.name}</div></div>
            <div className="col-md-6"><label className="form-label-custom">Available seats</label><div className="form-ctrl read-only">{available}</div></div>
            <fieldset className="col-12 ticket-choice">
              <legend className="form-label-custom">Would you like to choose the number of tickets? *</legend>
              <div className="d-flex flex-wrap gap-2">
                <label className={`ticket-choice-option ${chooseQuantity === "yes" ? "selected" : ""}`}>
                  <input type="radio" name="choose-ticket-quantity" value="yes" checked={chooseQuantity === "yes"} onChange={() => handleQuantityChoice("yes")} />
                  Yes, choose quantity
                </label>
                <label className={`ticket-choice-option ${chooseQuantity === "no" ? "selected" : ""}`}>
                  <input type="radio" name="choose-ticket-quantity" value="no" checked={chooseQuantity === "no"} onChange={() => handleQuantityChoice("no")} />
                  No, book 1 ticket
                </label>
              </div>
            </fieldset>
            {chooseQuantity === "yes" && <div className="col-md-6"><label className="form-label-custom" htmlFor="ticket-count">Number of Tickets</label><select id="ticket-count" className="form-ctrl" value={tickets} onChange={e => setTickets(Number(e.target.value))}>{Array.from({ length: limit }, (_, i) => i + 1).map(n => <option key={n}>{n}</option>)}</select></div>}
            {chooseQuantity === "no" && <div className="col-md-6"><label className="form-label-custom">Number of Tickets</label><div className="form-ctrl read-only">1 ticket</div></div>}
            <div className="col-md-6"><label className="form-label-custom">Total</label><div className="form-ctrl read-only">{event.price === 0 ? "Free" : `₹${(event.price * tickets).toLocaleString()}`}</div></div>
          </div>
          {event.price > 0 && <p className="payment-notice">Paid booking is disabled until a verified payment provider is connected. This prevents false payment confirmations.</p>}
          {error && <p className="field-err" role="alert">{error}</p>}
          <div className="d-flex gap-2 mt-4 justify-content-end"><button className="btn-ghost" onClick={close}>Cancel</button><button className="btn-primary-custom" disabled={submitting || !chooseQuantity || available === 0 || event.price > 0} onClick={confirm}>{submitting ? "Confirming…" : available === 0 ? "Sold Out" : !chooseQuantity ? "Choose Ticket Option" : "Confirm Registration"}</button></div>
        </div>
      </div>
    </div>
  );
}
