import { useState } from "react";
import { FUNCTION_SERVICES, FUNCTION_TYPES } from "./data.js";

export function ServicesPage({ go }) {
  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Made for Your Occasion</p>
        <h1 className="sec-title">Functions We Plan</h1>
        <div className="sec-rule" />
        <p className="page-intro">Every function starts with your requirements. We prepare the venue, vendors, décor, food, entertainment, and guest experience specifically for your order.</p>
        <div className="row g-4 mt-2">
          {FUNCTION_TYPES.map(service => (
            <div className="col-md-6 col-lg-4" key={service.id}>
              <article className="service-card">
                <img className="service-image" src={service.image} alt={`${service.title} event setup`} loading="lazy" />
                <h2>{service.title}</h2>
                <p>{service.text}</p>
                <button className="service-link" onClick={() => go(`/plan-function?type=${service.id}`)}>Plan this function →</button>
              </article>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const initialForm = {
  functionType:"", eventDate:"", alternateDate:"", city:"", venueStatus:"Need help finding a venue",
  venueBudgetRange:"", guestCount:"", budget:"", name:"", email:"", phone:"", notes:"",
};

const VENUE_BUDGETS = [
  { value:"25000-50000", label:"₹25,000 – ₹50,000", venueType:"Banquet halls and community halls", search:"banquet halls" },
  { value:"50000-100000", label:"₹50,000 – ₹1,00,000", venueType:"2–3 star hotels with function spaces", search:"2 star 3 star hotels with banquet hall" },
  { value:"above-100000", label:"Above ₹1,00,000", venueType:"5-star hotels and luxury venues", search:"5 star hotels with banquet hall" },
];

export function PlanFunctionPage({ state, api, toast, go }) {
  const queryType = new URLSearchParams(window.location.search).get("type") || "";
  const validType = FUNCTION_TYPES.some(item => item.id === queryType) ? queryType : "";
  const [form, setForm] = useState({
    ...initialForm, functionType:validType, name:state.currentUser?.name || "",
    email:state.currentUser?.email || "", phone:state.currentUser?.phone || "",
  });
  const [services, setServices] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const venueRecommendation = VENUE_BUDGETS.find(item => item.value === form.venueBudgetRange);
  const nearbyUrl = venueRecommendation && form.city.trim()
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueRecommendation.search} near ${form.city.trim()}`)}`
    : "";
  const embeddedMapUrl = venueRecommendation && form.city.trim()
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${venueRecommendation.search} near ${form.city.trim()}`)}&output=embed`
    : "";

  function update(field, value) { setForm(current => ({ ...current, [field]:value })); setErrors(current => ({ ...current, [field]:undefined })); }
  function toggleService(service) { setServices(current => current.includes(service) ? current.filter(item => item !== service) : [...current, service]); }

  function validate() {
    const next = {};
    if (!form.functionType) next.functionType = "Choose a function type.";
    if (!form.eventDate) next.eventDate = "Select your preferred date.";
    if (!form.city.trim()) next.city = "Enter the city or area.";
    if (form.venueStatus === "Need help finding a venue" && !form.venueBudgetRange) next.venueBudgetRange = "Select your venue price range.";
    if (!form.guestCount || Number(form.guestCount) < 1) next.guestCount = "Enter the expected number of guests.";
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phone)) next.phone = "Enter a 10-digit phone number.";
    if (services.length === 0) next.services = "Choose at least one service.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const enquiry = await api.createFunctionEnquiry({ ...form, guestCount:Number(form.guestCount), services }, state.currentUser);
      setReference(enquiry.reference || enquiry.id);
      toast("Your function request has been sent to our planning team.");
    } catch (error) { setErrors({ submit:error.message }); }
    finally { setSubmitting(false); }
  }

  const field = (name, label, type="text", props={}) => <div className="col-md-6"><label className="form-label-custom" htmlFor={`function-${name}`}>{label}</label><input id={`function-${name}`} className="form-ctrl" type={type} value={form[name]} onChange={e => update(name,e.target.value)} {...props}/>{errors[name] && <p className="field-err">{errors[name]}</p>}</div>;

  if (reference) return <div className="page-scroll section-pad"><div className="container"><div className="request-success"><div>🎉</div><h1>Request received</h1><p>Our planner will review your requirements and contact you to discuss ideas, availability, and quotation.</p><strong>Reference: {reference}</strong><div className="mt-4"><button className="btn-gold" onClick={() => state.currentUser ? go("dashboard") : go("home")}>{state.currentUser ? "Track in Dashboard" : "Return Home"}</button></div></div></div></div>;

  return (
    <div className="page-scroll section-pad">
      <div className="container">
        <p className="sec-eyebrow">Tell Us Your Vision</p><h1 className="sec-title">Plan Your Function</h1><div className="sec-rule" />
        <p className="page-intro">This is a request for planning and quotation—not a ticket purchase. Our team will contact you before anything is confirmed.</p>
        <form className="form-page function-form" onSubmit={submit}>
          <h2 className="form-section-title">Function details</h2>
          <div className="row g-3">
            <div className="col-md-6"><label className="form-label-custom" htmlFor="function-type">Function Type *</label><select id="function-type" className="form-ctrl" value={form.functionType} onChange={e=>update("functionType",e.target.value)}><option value="">Choose a function</option>{FUNCTION_TYPES.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select>{errors.functionType&&<p className="field-err">{errors.functionType}</p>}</div>
            {field("eventDate","Preferred Date *","date")}{field("alternateDate","Alternative Date","date")}{field("city","City / Area *","text",{placeholder:"e.g. Ahmedabad"})}
            <div className="col-md-6"><label className="form-label-custom" htmlFor="venue-status">Venue</label><select id="venue-status" className="form-ctrl" value={form.venueStatus} onChange={e=>{update("venueStatus",e.target.value);if(e.target.value!=="Need help finding a venue")update("venueBudgetRange","");}}><option>Need help finding a venue</option><option>Venue already booked</option><option>Function at home / private property</option></select></div>
            {form.venueStatus === "Need help finding a venue" && <div className="col-md-6"><label className="form-label-custom" htmlFor="venue-budget-range">Venue Price Range *</label><select id="venue-budget-range" className="form-ctrl" value={form.venueBudgetRange} onChange={e=>update("venueBudgetRange",e.target.value)}><option value="">Choose your venue budget</option>{VENUE_BUDGETS.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select>{errors.venueBudgetRange&&<p className="field-err">{errors.venueBudgetRange}</p>}</div>}
            {field("guestCount","Expected Guests *","number",{min:1,placeholder:"e.g. 300"})}{field("budget","Approximate Budget (₹)","number",{min:0,placeholder:"Optional"})}
          </div>
          {form.venueStatus === "Need help finding a venue" && venueRecommendation && <section className="venue-results" aria-live="polite"><div className="venue-results-head"><div><span>Venues near {form.city.trim() || "your area"}</span><h3>{venueRecommendation.venueType}</h3><p>Showing places matching your {venueRecommendation.label} venue category. Contact each venue to confirm its current price, capacity, and availability.</p></div>{nearbyUrl&&<a href={nearbyUrl} target="_blank" rel="noreferrer">Open full map ↗</a>}</div>{embeddedMapUrl?<iframe className="venue-map" title={`${venueRecommendation.venueType} near ${form.city.trim()}`} src={embeddedMapUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>:<div className="venue-map-placeholder">📍 Enter your city or area to display nearby venues here.</div>}</section>}
          <h2 className="form-section-title mt-4">Services required *</h2>
          <div className="service-options">{FUNCTION_SERVICES.map(service=><label className={`service-option ${services.includes(service)?"selected":""}`} key={service}><input type="checkbox" checked={services.includes(service)} onChange={()=>toggleService(service)}/><span>{service}</span></label>)}</div>{errors.services&&<p className="field-err">{errors.services}</p>}
          <h2 className="form-section-title mt-4">Your contact details</h2>
          <div className="row g-3">{field("name","Full Name *","text")}{field("email","Email Address *","email")}{field("phone","Phone Number *","tel",{maxLength:10,inputMode:"numeric"})}<div className="col-12"><label className="form-label-custom" htmlFor="function-notes">Ideas, theme, or special requirements</label><textarea id="function-notes" className="form-ctrl" rows="4" value={form.notes} onChange={e=>update("notes",e.target.value)} placeholder="Tell us what you have in mind…"/></div></div>
          {errors.submit&&<p className="field-err" role="alert">{errors.submit}</p>}
          <div className="form-submit-row"><p>No payment is required now.</p><button className="btn-primary-custom" disabled={submitting}>{submitting?"Sending request…":"Request a Consultation →"}</button></div>
        </form>
      </div>
    </div>
  );
}
