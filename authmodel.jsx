import { useState } from "react";
import { PREF_OPTIONS } from "./data.js";

export default function AuthModal({ api, dispatch, toast, refresh }) {
  const [tab, setTab] = useState("signup");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [prefs, setPrefs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const close = () => dispatch({ type: "CLOSE_MODAL" });

  function togglePref(pref) {
    setPrefs(current => {
      if (pref === "All Services") return current.includes(pref) ? [] : [pref];
      const withoutAll = current.filter(item => item !== "All Services");
      return withoutAll.includes(pref)
        ? withoutAll.filter(item => item !== pref)
        : [...withoutAll, pref];
    });
    setErrors(current => ({ ...current, prefs: undefined }));
  }

  function validate() {
    const next = {};
    if (tab === "signup" && !form.name.trim()) next.name = "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (tab === "signup" && !/^\d{10}$/.test(form.phone)) next.phone = "Enter a 10-digit phone number.";
    if (form.password.length < 8) next.password = "Use at least 8 characters.";
    if (tab === "signup" && form.password !== form.confirmPassword) next.confirmPassword = "Passwords do not match.";
    if (tab === "signup" && prefs.length === 0) next.prefs = "Choose at least one preference.";
    if (tab === "signup" && notifications.length === 0) next.notifications = "Choose how you would like to receive future updates.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    try {
      if (tab === "signup") {
        const user = await api.signUp({ ...form, preferences: prefs, notificationChannels: notifications.filter(item => item !== "none") });
        if (user) dispatch({ type: "LOGIN", payload: user });
        await refresh();
        toast(user ? `Welcome, ${form.name.split(" ")[0]}!` : "Check your email to confirm your account.");
      } else {
        const user = await api.signIn(form);
        dispatch({ type: "LOGIN", payload: user });
        await refresh();
        toast(`Welcome back, ${user.name?.split(" ")[0] || "there"}!`);
      }
      close();
    } catch (error) {
      setErrors({ submit: error.message || "Authentication failed." });
    } finally { setSubmitting(false); }
  }

  const input = (name, label, type = "text", props = {}) => (
    <div className="col-12">
      <label className="form-label-custom" htmlFor={`auth-${name}`}>{label}</label>
      <input id={`auth-${name}`} className="form-ctrl" type={type} value={form[name]} onChange={event => setForm({ ...form, [name]: event.target.value })} {...props} />
      {errors[name] && <p className="field-err">{errors[name]}</p>}
    </div>
  );

  function toggleNotification(channel) {
    setNotifications(current => {
      if (channel === "none") return current.includes("none") ? [] : ["none"];
      const withoutNone = current.filter(item => item !== "none");
      return withoutNone.includes(channel) ? withoutNone.filter(item => item !== channel) : [...withoutNone, channel];
    });
    setErrors(current => ({ ...current, notifications: undefined }));
  }

  return (
    <div className="modal-overlay" onClick={event => event.target === event.currentTarget && close()}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div className="modal-head d-flex justify-content-between align-items-start">
          <div><h4 id="auth-title">{tab === "signup" ? "Create Your Account" : "Welcome Back"}</h4><p>Secure email and password authentication</p></div>
          <button className="modal-close" onClick={close} aria-label="Close">✕</button>
        </div>
        <div className="d-flex auth-tabs">
          <button className={`auth-tab ${tab === "signup" ? "active" : ""}`} onClick={() => { setTab("signup"); setErrors({}); }}>Sign Up</button>
          <button className={`auth-tab ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setErrors({}); }}>Log In</button>
        </div>
        <form className="modal-body-inner" onSubmit={submit}>
          <div className="row g-3">
            {tab === "signup" && input("name", "Full Name *", "text", { autoComplete: "name" })}
            {input("email", "Email Address *", "email", { autoComplete: "email" })}
            {tab === "signup" && input("phone", "Phone Number *", "tel", { inputMode: "numeric", maxLength: 10, autoComplete: "tel" })}
            {input("password", "Password *", "password", { autoComplete: tab === "signup" ? "new-password" : "current-password" })}
            {tab === "signup" && input("confirmPassword", "Confirm Password *", "password", { autoComplete: "new-password" })}
            {tab === "signup" && (
              <fieldset className="col-12 preference-fieldset">
                <legend className="form-label-custom">Event Preferences *</legend>
                <p className="preference-help">Select one or more interests, or choose All Services.</p>
                <div className="d-flex flex-wrap gap-2 mt-1">
                  {PREF_OPTIONS.map(pref => {
                    const id = `preference-${pref.toLowerCase().replace(/\s+/g, "-")}`;
                    return (
                      <div className="pref-pill" key={pref}>
                        <input id={id} type="checkbox" checked={prefs.includes(pref)} onChange={() => togglePref(pref)} />
                        <label htmlFor={id}>{pref}</label>
                      </div>
                    );
                  })}
                </div>
                {prefs.length > 0 && <p className="preference-summary">Selected: {prefs.join(", ")}</p>}
                {errors.prefs && <p className="field-err" role="alert">{errors.prefs}</p>}
              </fieldset>
            )}
            {tab === "signup" && (
              <fieldset className="col-12 notification-consent">
                <legend className="form-label-custom">Future Offers & Event Notifications *</legend>
                <p className="preference-help">How may EventSphere contact you about new offers and ticketed events? You can choose both or decline promotional messages.</p>
                <div className="notification-options">
                  {[
                    ["email", "✉️", "Email", "Send offers to my registered email address"],
                    ["sms", "💬", "Text message (SMS)", "Send offers to my registered phone number"],
                    ["none", "🔕", "No promotional notifications", "Do not send me future marketing messages"],
                  ].map(([value, icon, title, description]) => (
                    <label className={`notification-option ${notifications.includes(value) ? "selected" : ""}`} key={value}>
                      <input type="checkbox" checked={notifications.includes(value)} onChange={() => toggleNotification(value)} />
                      <span className="notification-icon">{icon}</span>
                      <span><strong>{title}</strong><small>{description}</small></span>
                    </label>
                  ))}
                </div>
                {errors.notifications && <p className="field-err" role="alert">{errors.notifications}</p>}
              </fieldset>
            )}
            {errors.submit && <div className="col-12"><p className="field-err" role="alert">{errors.submit}</p></div>}
            <div className="col-12 d-flex gap-2 justify-content-end"><button type="button" className="btn-ghost" onClick={close}>Cancel</button><button className="btn-primary-custom" disabled={submitting}>{submitting ? "Please wait…" : tab === "signup" ? "Create Account" : "Log In →"}</button></div>
          </div>
        </form>
      </div>
    </div>
  );
}
