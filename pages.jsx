import { useState } from "react";
import { downloadCSV } from "./utils.js";
import EventCard from "./eventcard.jsx";

// ============================================================
//  pages/EventsPage.jsx
// ============================================================

import { CATEGORIES, EMOJI_MAP, FUNCTION_TYPES } from "./data.js";

// ============================================================
//  pages/DashboardPage.jsx
// ============================================================

export function HomePage({ state, dispatch, go }) {
  return (
    <div className="page-scroll">

      {/* ── Hero ── */}
      <section className="hero">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-7">
              <p className="hero-eyebrow">Your Function, Planned Around You</p>
              <h1 className="hero-title">
                We Create the Function <em>You Imagine</em>
              </h1>
              <p className="hero-sub">
                Weddings, ring ceremonies, birthdays, corporate functions, and more—planned from your requirements. We also publish selected concerts and public events for ticket booking.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button onClick={() => go("plan")} className="btn-gold">
                  Plan Your Function
                </button>
                <button
                  onClick={() => go("events")}
                  className="btn-outline-light-custom"
                >
                  Browse Ticketed Events →
                </button>
              </div>
            </div>

            {/* Stats strip */}
            <div className="col-lg-5">
              <div className="row g-0 align-items-center justify-content-center">
                <div className="col hero-stat">
                  <div className="num">500+</div>
                  <div className="lbl">Functions Planned</div>
                </div>
                <div className="col-auto hero-divider" />
                <div className="col hero-stat">
                  <div className="num">12+</div>
                  <div className="lbl">Planning Services</div>
                </div>
                <div className="col-auto hero-divider" />
                <div className="col hero-stat">
                  <div className="num">98%</div>
                  <div className="lbl">Satisfaction</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad service-preview">
        <div className="container">
          <p className="sec-eyebrow">Personal Celebrations</p><h2 className="sec-title">Tell Us What You Want to Arrange</h2><div className="sec-rule" />
          <div className="row g-4">{FUNCTION_TYPES.slice(0,4).map(item=><div className="col-sm-6 col-lg-3" key={item.id}><article className="service-card compact"><img className="service-image" src={item.image} alt={`${item.title} event setup`} loading="lazy"/><h3>{item.title}</h3><p>{item.text}</p><button className="service-link" onClick={()=>go(`/plan-function?type=${item.id}`)}>Request planning →</button></article></div>)}</div>
          <div className="text-center mt-4"><button className="btn-ghost" onClick={()=>go("services")}>View All Function Services</button></div>
        </div>
      </section>

      {/* ── Featured Events ── */}
      <section className="section-pad">
        <div className="container">
          <p className="sec-eyebrow">Public Events by EventSphere</p>
          <h2 className="sec-title">Upcoming Ticketed Events</h2>
          <div className="sec-rule" />
          <div className="row g-4">
            {state.events.slice(0, 3).map(ev => (
              <div className="col-md-4" key={ev.id}>
                <EventCard ev={ev} dispatch={dispatch} state={state} />
              </div>
            ))}
          </div>
          <div className="text-center mt-5">
            <button onClick={() => go("events")} className="btn-gold px-4 py-3">
              View All Ticketed Events →
            </button>
          </div>
        </div>
      </section>

      <hr className="divider-line" />

      {/* ── Why EventSphere ── */}
      <section className="section-pad" style={{ background:"#fff" }}>
        <div className="container">
          <p className="sec-eyebrow">Why EventSphere</p>
          <h2 className="sec-title">Built for the Experience</h2>
          <div className="sec-rule" />
          <div className="row g-4 mt-1">
            {[
              { image:"/images/experience/planning-team.jpg", title:"One Planning Team", text:"One coordinator helps shape your function from the first conversation to the final guest departure." },
              { image:"/images/experience/custom-design.jpg", title:"Designed for You", text:"Themes, venues, menus, entertainment, and suppliers are selected for your requirements and budget." },
              { image:"/images/experience/consultation.jpg", title:"Clear Consultation", text:"Send a request first, then review the plan and quotation before confirming anything." },
              { image:"/images/experience/ticket-sales.jpg", title:"Separate Ticket Sales", text:"Concerts and public events published by our company remain easy to discover and book online." },
            ].map((f, i) => (
              <div className="col-sm-6 col-lg-3" key={i}>
                <article className="experience-card">
                  <img src={f.image} alt={f.title} loading="lazy" />
                  <div className="experience-card-body"><h3>{f.title}</h3><p>{f.text}</p></div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}

export function EventsPage({ state, dispatch }) {
  const filtered = state.events.filter(ev => {
    const matchCat    = state.filter === "All" || ev.category === state.filter;
    const matchSearch = ev.title.toLowerCase().includes(state.search.toLowerCase()) ||
                        ev.location.toLowerCase().includes(state.search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Concerts & Public Experiences</p>
        <h2 className="sec-title">Ticketed Events</h2>
        <div className="sec-rule" />
        <p className="page-intro">These are events already arranged by our company. Ticket quantity and availability apply only here.</p>

        {/* Search */}
        <div className="d-flex search-wrap mb-4" style={{ maxWidth:440 }}>
          <input
            value={state.search}
            onChange={e => dispatch({ type:"SET_SEARCH", payload: e.target.value })}
            placeholder="Search by name or city…"
          />
          <button className="btn-search">Search</button>
        </div>

        {/* Category pills */}
        <div className="d-flex flex-wrap gap-2 mb-5">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => dispatch({ type:"SET_FILTER", payload: c })}
              className={`cat-pill ${state.filter === c ? "active" : ""}`}
            >
              {c !== "All" && <span className="me-1">{EMOJI_MAP[c]}</span>}{c}
            </button>
          ))}
        </div>

        {/* Cards grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-5" style={{ color:"var(--muted)" }}>
            <div style={{ fontSize:"3rem", marginBottom:"1rem" }}>🔍</div>
            <p>No events match your search. Try different keywords or reset the filter.</p>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map(ev => (
              <div className="col-md-6 col-lg-4" key={ev.id}>
                <EventCard ev={ev} dispatch={dispatch} state={state} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DashboardPage({ state, dispatch, toast, go, api, refresh }) {
  const tab    = state.dashTab;
  const setTab = t => dispatch({ type:"SET_DASH_TAB", payload: t });

  const myBookings = state.currentUser
    ? state.bookings.filter(b => b.email === state.currentUser.email)
    : state.bookings;

  const confirmed = myBookings.filter(b => b.status === "Confirmed").length;
  const spent     = myBookings.filter(b => b.status === "Confirmed").reduce((s, b) => s + b.total, 0);
  const enquiryTitle = type => FUNCTION_TYPES.find(item => item.id === type)?.title || type;
  const isHost = ["organizer", "admin"].includes(state.currentUser?.role);

  function getEventTitle(id) {
    return (state.events.find(e => e.id === id) || {}).title || "—";
  }
  async function cancel(id) {
    try {
      await api.cancelBooking(id, state.currentUser);
      dispatch({ type:"CANCEL_BOOKING", payload: id });
      await refresh();
      toast("Booking cancelled.");
    } catch (error) { toast(error.message); }
  }
  function exportAllUsers() {
    downloadCSV(state.users, `eventsphere-all-users-${new Date().toISOString().slice(0,10)}.csv`);
    toast("All users exported to CSV!");
  }
  function exportSingleUser(u) {
    downloadCSV([u], `eventsphere-user-${u.id}.csv`);
    toast(`Exported ${u.name}'s data.`);
  }

  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Overview</p>
        <h2 className="sec-title">Dashboard</h2>
        <div className="sec-rule" />

        {/* Stat cards */}
        <div className="row g-4 mb-4">
          {[
            { icon:"📋", val: state.enquiries.length,     desc:"Function Requests", trend:"Planning enquiries" },
            { icon:"✅", val: confirmed,                   desc:"Confirmed",         trend:"Active" },
            { icon:"🎫", val: myBookings.length,           desc:"Ticket Bookings",   trend:`₹${spent.toLocaleString()} total` },
            { icon:"📣", val: isHost ? state.users.length : "Private", desc:"Notification Contacts", trend:"Opted-in customers" },
          ].map((s, i) => (
            <div className="col-sm-6 col-lg-3" key={i}>
              <div className="stat-card">
                <div className="icon">{s.icon}</div>
                <div className="val">{s.val}</div>
                <div className="desc">{s.desc}</div>
                <div className="trend mt-1">{s.trend}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="d-flex gap-0 mb-0" style={{ borderBottom:"1px solid var(--border)" }}>
          <button className={`dash-tab ${tab==="enquiries"?"active":""}`} onClick={() => setTab("enquiries")}>Function Requests</button>
          <button className={`dash-tab ${tab==="bookings"?"active":""}`} onClick={() => setTab("bookings")}> 
            Ticket Bookings
          </button>
          {isHost && <button className={`dash-tab ${tab==="users"?"active":""}`} onClick={() => setTab("users")}>Notification Contacts</button>}
        </div>

        {tab === "enquiries" && <div className="request-list">{state.enquiries.length===0?<div className="empty-request"><p>You have not requested function planning yet.</p><button className="btn-gold" onClick={()=>go("plan")}>Plan a Function</button></div>:state.enquiries.map(item=><article className="request-card" key={item.id}><div><span className="request-reference">{item.reference || `FN-${String(item.id).slice(0,6).toUpperCase()}`}</span><h3>{enquiryTitle(item.function_type)}</h3><p>{item.city} · {item.guest_count} guests · {new Date(item.event_date).toLocaleDateString("en-IN")}</p></div><span className={`status-chip ${item.status==="Confirmed"?"chip-confirmed":"chip-pending"}`}>{item.status}</span></article>)}</div>}

        {/* ── BOOKINGS TAB ── */}
        {tab === "bookings" && (
          <div style={{ background:"#fff", border:"1px solid var(--border)", borderTop:"none", borderRadius:"0 0 10px 10px", overflow:"hidden" }}>
            <div style={{ overflowX:"auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Booking ID</th><th>Event</th><th>Name</th>
                    <th>Tickets</th><th>Amount</th><th>Status</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myBookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign:"center", color:"var(--muted)", padding:"2rem" }}>
                        No bookings yet.{" "}
                        <button
                          style={{ background:"none", border:"none", color:"var(--violet)", fontWeight:600, cursor:"pointer" }}
                          onClick={() => go("events")}
                        >Browse events →</button>
                      </td>
                    </tr>
                  ) : myBookings.map(b => (
                    <tr key={b.id}>
                      <td style={{ fontWeight:600, color:"var(--violet)" }}>{b.id}</td>
                      <td>{getEventTitle(b.eventId)}</td>
                      <td>{b.name}</td>
                      <td>{b.tickets}</td>
                      <td>{b.total === 0 ? "Free" : `₹${b.total.toLocaleString()}`}</td>
                      <td>
                        <span className={`status-chip ${
                          b.status==="Confirmed" ? "chip-confirmed" :
                          b.status==="Pending"   ? "chip-pending"   : "chip-cancelled"
                        }`}>{b.status}</span>
                      </td>
                      <td>
                        {b.status !== "Cancelled" && (
                          <button
                            onClick={() => cancel(b.id)}
                            style={{ background:"none", border:"1px solid var(--border)", borderRadius:4, padding:".22rem .7rem", fontSize:".75rem", cursor:"pointer", color:"var(--rose)" }}
                          >Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── USERS TAB ── */}
        {tab === "users" && isHost && (
          <div style={{ background:"#fff", border:"1px solid var(--border)", borderTop:"none", borderRadius:"0 0 10px 10px", overflow:"hidden" }}>
            <div className="d-flex align-items-center justify-content-between px-4 py-3" style={{ borderBottom:"1px solid var(--border)" }}>
              <div>
                <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:"1rem" }}>
                  Customers Who Accepted Notifications
                </span>
                <span style={{ fontSize:".8rem", color:"var(--muted)", marginLeft:".6rem" }}>
                  {state.users.length} contacts
                </span>
              </div>
              <button className="btn-export" onClick={exportAllUsers}>
                📥 Export Consented Contacts
              </button>
            </div>
            <div style={{ overflowX:"auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th><th>Allowed Contact</th><th>Channels</th>
                    <th>Interests</th><th>Registered</th><th>CSV</th>
                  </tr>
                </thead>
                <tbody>
                  {state.users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div style={{ width:28, height:28, borderRadius:"50%", background:"var(--violet)", color:"#fff", fontSize:".72rem", fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                            {u.name.charAt(0)}
                          </div>
                          {u.name}
                        </div>
                      </td>
                      <td><div className="contact-actions">{u.email && <a href={`mailto:${u.email}`}>✉️ {u.email}</a>}{u.phone && <a href={`sms:${u.phone}`}>💬 {u.phone}</a>}</div></td>
                      <td><div className="d-flex flex-wrap gap-1">{(u.notification_channels || []).map(channel => <span className="channel-chip" key={channel}>{channel === "sms" ? "SMS" : "Email"}</span>)}</div></td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {(u.preferences || []).map(p => (
                            <span key={p} style={{ background:"rgba(61,44,141,.08)", color:"var(--violet)", borderRadius:50, fontSize:".68rem", fontWeight:600, padding:".15rem .55rem" }}>
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ fontSize:".78rem", color:"var(--muted)", whiteSpace:"nowrap" }}>{u.registeredAt || u.created_at}</td>
                      <td>
                        <button className="btn-export" style={{ fontSize:".72rem", padding:".25rem .65rem" }} onClick={() => exportSingleUser(u)}>
                          📥 CSV
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}


// ============================================================
//  pages/CreatePage.jsx
// ============================================================

export function CreatePage({ dispatch, toast, go, api, state }) {
  const [form, setForm] = useState({
    title:"", category:"Gala", date:"", time:"",
    location:"", price:"", seats:"", desc:"", organizer:"", emoji:"🎉",
  });
  const [errors, setErrors] = useState({});
  const [done,   setDone]   = useState(false);

  function validate() {
    const e = {};
    if (!form.title.trim())    e.title    = "Title is required";
    if (!form.date)            e.date     = "Date is required";
    if (!form.location.trim()) e.location = "Location is required";
    if (!form.seats || isNaN(form.seats)) e.seats = "Valid seat count required";
    if (isNaN(form.price) || form.price === "") e.price = "Valid price required (0 for free)";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    const ev = {
      id:        Date.now(),
      title:     form.title,
      category:  form.category,
      date:      form.date,
      time:      form.time || "TBD",
      location:  form.location,
      price:     +form.price,
      seats:     +form.seats,
      booked:    0,
      emoji:     form.emoji,
      badge:     "badge-violet",
      desc:      form.desc || "A new exciting event.",
      organizer: form.organizer || "Organizer",
    };
    try {
      const saved = await api.createEvent(ev, state.currentUser);
      dispatch({ type:"ADD_EVENT", payload: saved });
      toast("Event published successfully!");
      setDone(true);
    } catch (error) { setErrors({ submit: error.message }); }
  }

  const inp = (field, type="text", props={}) => (
    <input
      id={field} type={type} className="form-ctrl"
      value={form[field]}
      onChange={e => setForm({ ...form, [field]: e.target.value })}
      {...props}
    />
  );

  if (done) return (
    <div className="page-scroll section-pad">
      <div className="container text-center py-5">
        <div style={{ fontSize:"4rem", marginBottom:"1rem" }}>🎉</div>
        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"2rem", marginBottom:".7rem" }}>
          Event Published!
        </h2>
        <p style={{ color:"var(--muted)", marginBottom:"2rem" }}>
          Your event is now live on EventSphere.
        </p>
        <div className="d-flex gap-3 justify-content-center">
          <button className="btn-gold px-4 py-2" onClick={() => go("events")}>View Events</button>
          <button className="btn-ghost px-4 py-2" onClick={() => { setDone(false); setForm({ title:"", category:"Gala", date:"", time:"", location:"", price:"", seats:"", desc:"", organizer:"", emoji:"🎉" }); }}>
            Create Another
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Organizer Portal</p>
        <h2 className="sec-title">Host a New Event</h2>
        <div className="sec-rule" />
        <div className="form-page">
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label-custom">Event Title *</label>
              {inp("title","text",{ placeholder:"e.g. Annual Tech Summit 2026" })}
              {errors.title && <p className="field-err">{errors.title}</p>}
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Category</label>
              <select className="form-ctrl" value={form.category} onChange={e => setForm({...form,category:e.target.value})}>
                {["Gala","Conference","Music","Food","Exhibition","Workshop","Sports"].map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Emoji</label>
              <select className="form-ctrl" value={form.emoji} onChange={e => setForm({...form,emoji:e.target.value})}>
                {["🎉","🎭","💻","🎸","🍽️","🖼️","🚀","📊","🎪","⚽","🏆","🎤"].map(e=><option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Event Date *</label>
              {inp("date","date")}
              {errors.date && <p className="field-err">{errors.date}</p>}
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Start Time</label>
              {inp("time","time")}
            </div>
            <div className="col-12">
              <label className="form-label-custom">Venue / Location *</label>
              {inp("location","text",{ placeholder:"e.g. MMRDA Grounds, Mumbai" })}
              {errors.location && <p className="field-err">{errors.location}</p>}
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Ticket Price (₹) — 0 for Free *</label>
              {inp("price","number",{ placeholder:"0", min:0 })}
              {errors.price && <p className="field-err">{errors.price}</p>}
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Total Seats *</label>
              {inp("seats","number",{ placeholder:"500", min:1 })}
              {errors.seats && <p className="field-err">{errors.seats}</p>}
            </div>
            <div className="col-12">
              <label className="form-label-custom">Organizer Name</label>
              {inp("organizer","text",{ placeholder:"Your name or organization" })}
            </div>
            <div className="col-12">
              <label className="form-label-custom">Description</label>
              <textarea
                className="form-ctrl" rows={4}
                placeholder="Describe your event…"
                value={form.desc}
                onChange={e => setForm({...form, desc:e.target.value})}
              />
            </div>
          </div>
          <div className="d-flex gap-3 justify-content-end mt-2">
            <button className="btn-ghost" onClick={() => go("events")}>Cancel</button>
            <button className="btn-primary-custom" onClick={handleSubmit}>Publish Event 🚀</button>
          </div>
          {errors.submit && <p className="field-err">{errors.submit}</p>}
        </div>
      </div>
    </div>
  );
}


// ============================================================
//  pages/ContactPage.jsx
// ============================================================

export function ContactPage({ toast, api, state }) {
  const [f, setF] = useState({ name:"", email:"", subject:"", msg:"" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function send() {
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !f.msg.trim()) { setError("Name, valid email, and message are required."); return; }
    setSending(true); setError("");
    try {
      await api.sendMessage({ name:f.name.trim(), email:f.email.trim(), subject:f.subject.trim(), message:f.msg.trim() }, state.currentUser);
      toast("Message sent! We'll get back to you within 24 hours.");
      setF({ name:"", email:"", subject:"", msg:"" });
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  }

  const contacts = [
    { icon:"📍", head:"Head Office", body:"12 Brigade Road, Bengaluru, Karnataka 560001" },
    { icon:"📞", head:"Phone",        body:"+91 80 1234 5678" },
    { icon:"✉️", head:"Email",        body:"hello@eventsphere.in" },
    { icon:"🕐", head:"Support Hours",body:"Mon–Sat, 9 AM – 7 PM IST" },
  ];

  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Get in Touch</p>
        <h2 className="sec-title">Contact Us</h2>
        <div className="sec-rule" />
        <div className="row g-5 align-items-start">

          {/* Contact info */}
          <div className="col-lg-5">
            {contacts.map((c, i) => (
              <div key={i} className="d-flex gap-3 mb-4">
                <div style={{ fontSize:"1.5rem", flexShrink:0 }}>{c.icon}</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:".88rem", marginBottom:".2rem" }}>{c.head}</div>
                  <div style={{ color:"var(--muted)", fontSize:".85rem" }}>{c.body}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Contact form */}
          <div className="col-lg-7">
            <div className="form-page" style={{ maxWidth:"100%" }}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label-custom">Your Name</label>
                  <input className="form-ctrl" placeholder="Priya Sharma" value={f.name} onChange={e => setF({...f,name:e.target.value})} />
                </div>
                <div className="col-md-6">
                  <label className="form-label-custom">Email Address</label>
                  <input className="form-ctrl" type="email" placeholder="you@email.com" value={f.email} onChange={e => setF({...f,email:e.target.value})} />
                </div>
                <div className="col-12">
                  <label className="form-label-custom">Subject</label>
                  <input className="form-ctrl" placeholder="How can we help?" value={f.subject} onChange={e => setF({...f,subject:e.target.value})} />
                </div>
                <div className="col-12">
                  <label className="form-label-custom">Message</label>
                  <textarea className="form-ctrl" rows={5} placeholder="Write your message here…" value={f.msg} onChange={e => setF({...f,msg:e.target.value})} />
                </div>
              </div>
              <div className="d-flex justify-content-end mt-3">
                <button className="btn-primary-custom px-5" disabled={sending} onClick={send}>{sending ? "Sending…" : "Send Message →"}</button>
              </div>
              {error && <p className="field-err" role="alert">{error}</p>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
