import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { api } from "../api.js";

const links = [
  ["About", "/about"],
  ["Services", "/services"],
  ["Technologies", "/technologies"],
  ["Work", "/portfolio"],
  ["Insights", "/insights"],
  ["Careers", "/careers"]
];

export function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

export function Reveal({ children, className = "" }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`}>{children}</div>;
}

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [email, setEmail] = useState("");
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const location = useLocation();
  useEffect(() => {
    setMenuOpen(false);
    setNewsletterMessage("");
  }, [location.pathname]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  async function subscribe(event) {
    event.preventDefault();
    setNewsletterMessage("Submitting…");
    try {
      const result = await api("/public/subscribers", { method: "POST", body: JSON.stringify({ email, consent: newsletterConsent }) });
      setNewsletterMessage(result.message);
      setEmail("");
      setNewsletterConsent(false);
    } catch (error) {
      setNewsletterMessage(error.message);
    }
  }
  return (
    <>
      <ScrollReset />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className={`site-header ${scrolled ? "header-scrolled" : ""}`}>
        <div className="nav-shell container">
          <Link className="brand" to="/" aria-label="InnoVixus home">
            <span className="brand-mark">i<span>.</span></span><span>innovixus</span>
          </Link>
          <button className="mobile-menu" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
            {links.map(([label, to]) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>)}
            <Link className="button button-small nav-cta" to="/contact">Let’s talk <ArrowUpRight size={15} /></Link>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <Link className="brand" to="/"><span className="brand-mark">i<span>.</span></span><span>innovixus</span></Link>
            <p>Thoughtful technology for ambitious ideas. Your next chapter starts with a conversation.</p>
            <Link className="footer-email" to="/contact">Start a conversation <ArrowUpRight size={15} /></Link>
          </div>
          <div className="footer-links">
            <div><h3>Explore</h3><Link to="/about">About</Link><Link to="/services">Services</Link><Link to="/portfolio">Selected work</Link><Link to="/industries">Industries</Link></div>
            <div><h3>Resources</h3><Link to="/insights">Insights</Link><Link to="/careers">Careers</Link><Link to="/faq">FAQs</Link><Link to="/quote">Request a quote</Link></div>
            <div><h3>Stay in the loop</h3>
              <form className="newsletter-form" onSubmit={subscribe}>
                <label className="sr-only" htmlFor="newsletter-email">Email address</label>
                <input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required />
                <button aria-label="Subscribe to newsletter" type="submit"><ArrowUpRight size={17} /></button>
                <label className="newsletter-consent"><input type="checkbox" checked={newsletterConsent} onChange={(event) => setNewsletterConsent(event.target.checked)} required /><span>I agree to receive email updates.</span></label>
              </form>
              <p className="newsletter-feedback" role="status">{newsletterMessage || "Occasional ideas, no noise."}</p>
              {import.meta.env.VITE_WHATSAPP_PHONE && <a href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_PHONE}`} target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a>}
            </div>
          </div>
        </div>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} InnoVixus. Replace this working name with your approved brand.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link><Link to="/admin/login">Admin</Link></div></div>
      </footer>
    </>
  );
}

export function PageIntro({ eyebrow, title, lead }) {
  return <section className="page-intro container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{lead && <p className="intro-lead">{lead}</p>}</section>;
}

export function SectionHeading({ eyebrow, title, copy, link, to }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{link && <Link className="text-link" to={to}>{link} <ArrowUpRight size={16} /></Link>}</div>;
}
