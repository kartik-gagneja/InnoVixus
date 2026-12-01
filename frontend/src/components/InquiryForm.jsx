import { useEffect, useState } from "react";
import { api } from "../api.js";

export function InquiryForm({ kind = "contact" }) {
  // Contact aur quote form same hai; quote mode mein budget/timeline fields bhi dikhte hain.
  const [services, setServices] = useState([]);
  const [servicesError, setServicesError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "", message: "", budget: "", timeline: "", consent: false, website: "" });
  const [state, setState] = useState({ loading: false, error: "", success: "" });
  const isQuote = kind === "quote";
  useEffect(() => {
    // Service dropdown backend se bharte hain; fail hone par baaki form phir bhi kaam karta hai.
    let active = true;
    api("/public/services").then(({ items }) => active && setServices(items))
      .catch((error) => active && setServicesError(error.message));
    return () => { active = false; };
  }, []);
  function update(event) {
    // Ek handler text/select aur checkbox inputs ko unke sahi value type ke saath state mein rakhta hai.
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }
  async function submit(event) {
    // Native submit rok kar request bhejte hain; success par form reset, error par message show hota hai.
    event.preventDefault();
    setState({ loading: true, error: "", success: "" });
    try {
      const result = await api("/public/inquiries", { method: "POST", body: JSON.stringify({ ...form, kind }) });
      setState({ loading: false, error: "", success: result.message });
      setForm({ name: "", email: "", phone: "", service: "", message: "", budget: "", timeline: "", consent: false, website: "" });
    } catch (error) {
      setState({ loading: false, error: error.message, success: "" });
    }
  }
  return <form className="inquiry-form form-card" onSubmit={submit}>
    {/* Required fields par browser validation apply hoti hai; quote mode mein extra project details aati hain. */}
    <div className="form-grid">
      <label>Your name<input name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={update} /></label>
      <label>Work email<input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={update} /></label>
      <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={update} /></label>
      <label>Service interest<select name="service" value={form.service} onChange={update}><option value="">Choose a service</option>{services.map((item) => <option key={item._id} value={item.title}>{item.title}</option>)}<option value="Not sure yet">Not sure yet</option></select>{servicesError && <span className="field-note">Service list unavailable. You can still choose “Not sure yet”.</span>}</label>
      {isQuote && <><label>Budget range<select name="budget" value={form.budget} onChange={update}><option value="">Select a range</option>{["Under $5k", "$5k–$15k", "$15k–$50k", "$50k+", "To be discussed"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Desired timeline<select name="timeline" value={form.timeline} onChange={update}><option value="">Select a timeline</option>{["As soon as possible", "1–3 months", "3–6 months", "Flexible"].map((item) => <option key={item}>{item}</option>)}</select></label></>}
      <label className="form-wide">Project overview<textarea name="message" rows="5" required minLength={10} maxLength={5000} placeholder="What are you looking to build or improve?" value={form.message} onChange={update} /></label>
      {/* Hidden honeypot field automated spam submissions ko identify karne ke kaam aata hai. */}
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" value={form.website} onChange={update} /></label>
      {/* Request bhejne se pehle contact consent required hai. */}
      <label className="consent-check form-wide"><input name="consent" type="checkbox" required checked={form.consent} onChange={update} /><span>I agree to be contacted about this request and have read the <a href="/privacy">privacy notice</a>.</span></label>
    </div>
    {state.error && <p className="form-message form-error" role="alert">{state.error}</p>}
    {state.success && <p className="form-message form-success" role="status">{state.success}</p>}
    <button className="button" type="submit" disabled={state.loading}>{state.loading ? "Sending…" : isQuote ? "Send project brief" : "Send message"} <span aria-hidden="true">↗</span></button>
    <p className="form-note">Your details are used only to respond to this request.</p>
  </form>;
}
