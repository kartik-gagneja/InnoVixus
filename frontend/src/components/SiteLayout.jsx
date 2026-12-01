import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Menu, PhoneCall, X } from "lucide-react";
import { BrandMark } from "./BrandMark.jsx";
import { contactEmail, contactPhone, formatPhone, gmailComposeUrl } from "../contact.js";

// Header ke menu links aur unke mega-menu groups ka data.
const links = [
  ["Home", "/"],
  ["About", "/about", [["Inside InnoVixus", ["About us", "/about"], ["Our approach", "/about#approach"], ["FAQs", "/faq"]]]],
  ["Services", "/services", [["Explore services", ["All services", "/services"], ["Web development", "/services/web-development"], ["Mobile applications", "/services/mobile-app-development"]], ["Digital solutions", ["Custom software", "/services/custom-software-development"], ["AI solutions", "/services/ai-solutions"], ["Cybersecurity", "/services/cybersecurity"]]]],
  ["Technologies", "/technologies", [["Capabilities", ["All technologies", "/technologies"], ["Web and mobile", "/technologies"], ["Artificial intelligence", "/technologies"]], ["Technology stack", ["Cloud platforms", "/technologies"], ["Cybersecurity", "/technologies"], ["Creative tools", "/technologies"]]]],
  ["Contact us", "/contact"]
];

export function ScrollReset() {
  // Route ka path badalte hi user ko naye page ke top par le jaata hai.
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);
  return null;
}

export function Reveal({ children, className = "" }) {
  // Section viewport mein aane par reveal hota hai; unsupported browser mein seedha visible rehta hai.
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
  // Public site ka shared header, responsive navigation, page slot aur footer manage karta hai.
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(null);
  const hoverTimer = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const isAboutPage = location.pathname === "/about";
  useEffect(() => {
    // Navigation ke baad mobile/mega menu band karke pending hover timer clear karte hain.
    setMenuOpen(false);
    setMegaOpen(null);
    window.clearTimeout(hoverTimer.current);
  }, [location.pathname]);
  useEffect(() => {
    // Scroll position se header ka compact appearance toggle hota hai.
    const update = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      {(isHomePage || isAboutPage) && <div className="site-bg-motion" aria-hidden="true"><div className="site-bg-orb site-bg-orb-cyan" /><div className="site-bg-orb site-bg-orb-blue" /><div className="site-bg-orb site-bg-orb-violet" /><svg className="site-bg-network" viewBox="0 0 1600 900" preserveAspectRatio="none">
        <g className="network-nodes"><circle cx="78" cy="82" r="3"/><circle cx="155" cy="218" r="4"/><circle cx="276" cy="124" r="5"/><circle cx="396" cy="186" r="3"/><circle cx="534" cy="104" r="5"/><circle cx="681" cy="171" r="3"/><circle cx="798" cy="78" r="5"/><circle cx="928" cy="165" r="3"/><circle cx="1072" cy="88" r="4"/><circle cx="1208" cy="186" r="5"/><circle cx="1363" cy="114" r="3"/><circle cx="1518" cy="209" r="5"/><circle cx="196" cy="372" r="5"/><circle cx="328" cy="438" r="3"/><circle cx="465" cy="331" r="5"/><circle cx="604" cy="402" r="4"/><circle cx="748" cy="300" r="5"/><circle cx="886" cy="369" r="3"/><circle cx="1030" cy="272" r="5"/><circle cx="1174" cy="356" r="4"/><circle cx="1320" cy="268" r="5"/><circle cx="1464" cy="352" r="3"/><circle cx="142" cy="638" r="3"/><circle cx="278" cy="714" r="5"/><circle cx="418" cy="588" r="4"/><circle cx="554" cy="672" r="3"/><circle cx="699" cy="560" r="5"/><circle cx="837" cy="644" r="3"/><circle cx="978" cy="526" r="5"/><circle cx="1115" cy="613" r="4"/><circle cx="1261" cy="493" r="5"/><circle cx="1399" cy="584" r="3"/><circle cx="1534" cy="470" r="5"/><circle cx="44" cy="804" r="4"/><circle cx="214" cy="862" r="3"/><circle cx="374" cy="786" r="5"/><circle cx="579" cy="845" r="3"/><circle cx="763" cy="790" r="4"/><circle cx="943" cy="866" r="5"/><circle cx="1136" cy="788" r="3"/><circle cx="1298" cy="842" r="5"/><circle cx="1470" cy="778" r="3"/><circle cx="1572" cy="856" r="4"/></g>
        <g className="network-pulses"><circle cx="534" cy="104" r="8"/><circle cx="1030" cy="272" r="7"/><circle cx="699" cy="560" r="8"/><circle cx="1363" cy="114" r="7"/></g>
        <g className="network-travelers"><circle r="4"><animateMotion dur="3.2s" repeatCount="indefinite" path="M155 218 C265 78 445 264 534 104 S735 236 681 171" /></circle><circle r="3.5"><animateMotion dur="4.1s" begin="-1.7s" repeatCount="indefinite" path="M196 372 C290 520 434 252 604 402 S800 220 886 369" /></circle><circle r="4"><animateMotion dur="3.6s" begin="-2.2s" repeatCount="indefinite" path="M978 526 C1100 450 1160 710 1261 493 S1420 682 1534 470" /></circle><circle r="3"><animateMotion dur="4.7s" begin="-3.4s" repeatCount="indefinite" path="M928 165 C1040 60 1130 462 1174 356 S1390 210 1464 352" /></circle><circle r="3.5"><animateMotion dur="3.8s" begin="-1.1s" repeatCount="indefinite" path="M44 804 C200 716 264 905 374 786 S655 737 763 790" /></circle><circle r="4"><animateMotion dur="4.4s" begin="-2.8s" repeatCount="indefinite" path="M943 866 C1050 725 1185 910 1298 842 S1450 710 1572 856" /></circle></g>
      </svg></div>}
      <ScrollReset />
      <a className="skip-link" href="#main">Skip to content</a>
      {/* Sticky header: desktop mega menus, mobile toggle aur direct contact actions. */}
      <header className={`site-header ${scrolled ? "header-scrolled" : ""}`}>
        <div className="nav-shell container">
          <Link className="brand" to="/" aria-label="InnoVixus home">
            <img className="brand-logo" src="/innovixus-logo.svg" alt="" />
            <span className="brand-name">inno<span>vixus</span></span>
          </Link>
          <button className="mobile-menu" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          {/* NavLink current route ko highlight karta hai; grouped links hover/focus par mega menu kholte hain. */}
          <nav id="main-navigation" className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
            {links.map(([label, to, groups]) => groups ? <div className="nav-item" key={to} onMouseEnter={() => { window.clearTimeout(hoverTimer.current); setMegaOpen(label); }} onMouseLeave={() => { hoverTimer.current = window.setTimeout(() => setMegaOpen((open) => open === label ? null : open), 180); }}>
              <NavLink to={to} className={({ isActive }) => `nav-link nav-trigger ${isActive || megaOpen === label ? "active" : ""}`} aria-expanded={megaOpen === label} onFocus={() => setMegaOpen(label)}>{label}</NavLink>
              {megaOpen === label && <div className="mega-menu"><aside className="mega-intro"><span className="eyebrow">Explore</span><h2>{label}<span>.</span></h2><p>{label === "Technologies" ? "Explore the tools and capabilities we use to bring ideas to life." : label === "Services" ? "Thoughtful digital services shaped around your goals." : "Get to know the people and ideas behind InnoVixus."}</p></aside><div className="mega-groups">{groups.map(([heading, ...items]) => <section className="mega-group" key={heading}><span className="eyebrow">{heading}</span>{items.map(([text, href]) => <Link key={text} to={href} onClick={() => setMegaOpen(null)}>{text}<ArrowUpRight size={14} /></Link>)}</section>)}</div></div>}
            </div> : <NavLink key={to} to={to} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>)}
          </nav>
          <div className="header-actions" role="group" aria-label="Contact options">
            {contactEmail && <a className="header-icon" href={gmailComposeUrl(contactEmail)} target="_blank" rel="noreferrer" aria-label={`Email InnoVixus at ${contactEmail}`} title={`Email ${contactEmail}`}><Mail size={18} /></a>}
            {contactPhone && <a className="header-icon" href={`tel:+${contactPhone}`} aria-label={`Call InnoVixus at ${formatPhone(contactPhone)}`} title={`Call ${formatPhone(contactPhone)}`}><PhoneCall size={18} /></a>}
            {contactPhone && <a className="header-icon header-whatsapp" href={`https://wa.me/${contactPhone}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp"><MessageCircle size={19} /></a>}
          </div>
        </div>
      </header>
      {/* Har public route ka page content yahan insert hota hai. */}
      <main id="main"><Outlet /></main>
      {/* Footer links public pages, resources, legal pages aur admin login tak le jaate hain. */}
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <Link className="brand footer-brand-link" to="/"><img className="brand-logo" src="/innovixus-logo.svg" alt="InnoVixus" /><span className="brand-name">inno<span>vixus</span></span></Link>
            <p>Thoughtful technology for ambitious ideas. We build clear, useful digital experiences for businesses ready to move forward.</p>
            <h3 className="footer-follow-title">Follow Us</h3>
            <div className="footer-socials" aria-label="InnoVixus social links">
              {contactEmail && <a href={gmailComposeUrl(contactEmail)} target="_blank" rel="noreferrer" aria-label="Email InnoVixus"><Mail size={17} /></a>}
              {contactPhone && <a href={`tel:+${contactPhone}`} aria-label="Call InnoVixus"><PhoneCall size={17} /></a>}
              {contactPhone && <a href={`https://wa.me/${contactPhone}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={17} /></a>}
            </div>
          </div>
          <nav className="footer-link-group" aria-label="Web design">
            <h3>Web Design</h3>
            <Link to="/services/ui-ux-design">UI/UX Design</Link>
            <Link to="/services/web-development">Premium Web Design</Link>
            <Link to="/services/web-development">Dynamic Web Design</Link>
            <Link to="/technologies">Design Systems</Link>
          </nav>
          <nav className="footer-link-group" aria-label="Development">
            <h3>Development</h3>
            <Link to="/services/web-development">Web Development</Link>
            <Link to="/services/custom-software-development">Custom Software</Link>
            <Link to="/services/mobile-app-development">Mobile App Development</Link>
            <Link to="/services/ai-solutions">AI-Powered Solutions</Link>
            <Link to="/services/ecommerce-development">E-commerce Development</Link>
          </nav>
          <nav className="footer-link-group" aria-label="Digital marketing">
            <h3>Digital Marketing</h3>
            <Link to="/technologies">SEO Services</Link>
            <Link to="/technologies">Performance Marketing</Link>
            <Link to="/services/ui-ux-design">Social Media Marketing</Link>
            <Link to="/services/video-editing">Content Marketing</Link>
          </nav>
        </div>
        <section className="footer-contact-section container" aria-labelledby="footer-contact-title">
          <h2 id="footer-contact-title">Get In Touch</h2>
          <div className="footer-contact-grid">
            {contactPhone && <a className="footer-contact-card" href={`tel:+${contactPhone}`}><span className="footer-contact-icon"><PhoneCall size={18} /></span><span><small>Call Us</small><strong>{formatPhone(contactPhone)}</strong></span></a>}
            {contactEmail && <a className="footer-contact-card" href={gmailComposeUrl(contactEmail)} target="_blank" rel="noreferrer"><span className="footer-contact-icon"><Mail size={18} /></span><span><small>Email Us</small><strong>{contactEmail}</strong></span></a>}
            <div className="footer-contact-card"><span className="footer-contact-icon"><MapPin size={18} /></span><span><small>Our Office</small><strong>Bhoop colony, Street no. 3, House no. 51, Sri Ganganagar, Rajasthan</strong></span></div>
          </div>
          <div className="footer-cta">
            <div><strong>Let&apos;s Build Something Great Together.</strong><p>Have a project in mind? Turn your ideas into a useful digital experience.</p></div>
            <Link className="footer-cta-button" to="/contact">Let&apos;s Talk <ArrowUpRight size={17} /></Link>
          </div>
        </section>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} InnoVixus. All rights reserved.</span><div className="footer-legal-links"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link><Link to="/admin/login">Admin</Link></div></div>
      </footer>
    </>
  );
}

export function PageIntro({ eyebrow, title, lead, className = "" }) {
  // Listing/static pages ke liye consistent eyebrow, title aur optional intro text.
  return <section className={`page-intro container ${className}`}><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{lead && <p className="intro-lead">{lead}</p>}</section>;
}

export function SectionHeading({ eyebrow, title, copy, link, to }) {
  // Content sections ka reusable heading; zarurat par right-side navigation link bhi leta hai.
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{link && <Link className="text-link" to={to}>{link} <ArrowUpRight size={16} /></Link>}</div>;
}
