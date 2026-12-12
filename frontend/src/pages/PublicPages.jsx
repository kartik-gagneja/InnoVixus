import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Code2, Globe2, Layers3, Mail, MapPin, MessageCircle, MoveUpRight, Palette, Phone, ShieldCheck, Smartphone, Sparkles, Video } from "lucide-react";
import { api, assetUrl, useSeo } from "../api.js";
import { ArticleCards, ProjectCards, ServiceCards, StateMessage } from "../components/Content.jsx";
import { InquiryForm } from "../components/InquiryForm.jsx";
import { PageIntro, Reveal, SectionHeading } from "../components/SiteLayout.jsx";
import { contactEmail, contactPhone, formatPhone, gmailComposeUrl } from "../contact.js";

function usePublic(resource, params = "") {
  // Public API resource load karta hai; stale component par response apply na ho isliye active guard hai.
  const [state, setState] = useState({ items: [], loading: true, error: "" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: "" }));
    api(`/public/${resource}${params}`)
      .then((result) => active && setState({ items: result.items || [], loading: false, error: "" }))
      // Published CMS lists are optional; built-in page content remains usable when the API is offline.
      .catch(() => active && setState({ items: [], loading: false, error: "" }));
    return () => { active = false; };
  }, [resource, params, reload]);
  return { ...state, retry: () => setReload((count) => count + 1) };
}

function PageState({ state, noun, showEmpty = true }) {
  // Listing pages ke loading/error/empty states ko ek jagah consistent rakhta hai.
  if (state.loading || state.error) return <StateMessage loading={state.loading} error={state.error} onRetry={state.retry} />;
  if (!state.items.length) return showEmpty ? <StateMessage empty /> : null;
  return <p className="sr-only" aria-live="polite">{state.items.length} {noun} loaded.</p>;
}

// About page par company ke core capability cards ke liye static display data.
const aboutCapabilities = [
  { title: "Web Development", category: "Web", copy: "Responsive websites and web applications shaped around your business and customers.", infographicCopy: "Websites & web apps", icon: Code2 },
  { title: "App Development", category: "Android & iOS", copy: "Mobile app experiences that help customers connect with your services on the go.", infographicCopy: "Android & iOS apps", icon: Smartphone },
  { title: "Graphic Design", category: "Design", copy: "Brand visuals and digital assets that make your business clear and memorable.", infographicCopy: "Brand & digital visuals", icon: Palette },
  { title: "Artificial Intelligence", category: "AI", copy: "Useful AI features and automation designed around real business workflows.", infographicCopy: "Smart tools & automation", icon: Sparkles },
  { title: "Cybersecurity", category: "Security", copy: "Security-aware thinking to help protect digital products and reduce common risks.", infographicCopy: "Secure digital products", icon: ShieldCheck },
  { title: "Video Editing", category: "Creative", copy: "Polished video content for your brand, product, or next campaign.", infographicCopy: "Video for your brand", icon: Video }
];

// Service content unavailable ho to error state mein built-in fallback catalog dikhaya jaata hai.
const serviceCatalog = [
  { slug: "web-development", title: "Web Development", category: "Web platforms", icon: Code2, summary: "Fast, clear websites and web applications built around how your business works.", description: "From your first landing page to a feature-rich customer portal, we design and develop web experiences that are easy to use, simple to manage and ready to grow.", includes: ["Business websites and landing pages", "Customer portals and web applications", "Content management and integrations"], outcomes: "A responsive, accessible web presence that gives customers a clear path to take action." },
  { slug: "mobile-app-development", title: "Mobile App Development", category: "Android & iOS", icon: Smartphone, summary: "Useful mobile experiences that put your business in your customers’ hands.", description: "We shape mobile apps around real journeys, from onboarding and booking to payments, notifications and account management. Each screen is designed for a focused experience on the go.", includes: ["Android and iOS application design", "Customer journeys and in-app flows", "API integration, testing and release support"], outcomes: "A polished mobile product that keeps your service close to the people who rely on it." },
  { slug: "custom-software-development", title: "Custom Software Development", category: "Engineering", icon: Layers3, summary: "Tailored software for processes that deserve more than a spreadsheet.", description: "When off-the-shelf tools no longer fit, we turn your workflow into dependable software. We map the process, define the right features and build in clear stages.", includes: ["Workflow and operations tools", "Dashboards, admin panels and automation", "Systems integration and scalable architecture"], outcomes: "Software that reduces repetitive work and gives your team a better view of what matters." },
  { slug: "ui-ux-design", title: "UI/UX & Graphic Design", category: "Design", icon: Palette, summary: "Brand and product design that makes every interaction feel considered.", description: "We combine visual identity, interface design and user experience thinking so your business looks consistent and customers know what to do next.", includes: ["UI/UX strategy and wireframes", "Design systems and interface libraries", "Brand visuals, social assets and campaign design"], outcomes: "A memorable visual language and digital experience that feels clear from the first click." },
  { slug: "ai-solutions", title: "AI Solutions", category: "Artificial intelligence", icon: Sparkles, summary: "Practical AI features and automation for everyday business tasks.", description: "AI works best when it solves a specific problem. We identify useful opportunities, design the experience around people and connect intelligent features to your existing workflow.", includes: ["AI workflow discovery and planning", "Content, support and operations automation", "Custom AI-enabled product features"], outcomes: "Focused automation that saves time while keeping people in control of important decisions." },
  { slug: "cybersecurity", title: "Cybersecurity", category: "Security", icon: ShieldCheck, summary: "Security-aware products and practical protection for digital operations.", description: "We help you reduce common risks through safer design, stronger controls and clear technical guidance. Security becomes part of the product, not an afterthought.", includes: ["Security review and risk identification", "Authentication and data-protection guidance", "Secure development practices and hardening"], outcomes: "A stronger foundation for protecting customer trust, business data and day-to-day operations." },
  { slug: "ecommerce-development", title: "E-commerce Development", category: "Commerce", icon: Globe2, summary: "Online stores that make it easy to discover, buy and come back.", description: "We create commerce journeys that support your products, brand and customers from the first browse through payment, fulfilment and follow-up.", includes: ["Storefront design and product journeys", "Payments, inventory and platform integrations", "Mobile-first conversion improvements"], outcomes: "A dependable store experience that helps customers purchase with confidence." },
  { slug: "video-editing", title: "Video Editing", category: "Creative", icon: Video, summary: "On-brand video content for campaigns, products and social channels.", description: "We shape raw footage and existing brand assets into concise video stories that communicate your message clearly across the channels your customers use.", includes: ["Promotional and social video editing", "Product explainers and motion graphics", "Brand-aligned formats for digital channels"], outcomes: "High-quality visual content that is easy to understand, share and remember." }
];
const serviceIcons = Object.fromEntries(serviceCatalog.map(({ slug, icon }) => [slug, icon]));

function ServiceShowcase({ items }) {
  // Service catalog ke cards banata hai; har card us service ke slug wale detail page tak jaata hai.
  return <div className="service-showcase-grid">{items.map((service, index) => {
    const Icon = service.icon;
    return <Reveal className="service-showcase-reveal" key={service.slug}><Link className="service-showcase-card" to={`/services/${service.slug}`} style={{ "--service-index": index }}>
      <span className="service-showcase-depth" aria-hidden="true" /><span className="service-showcase-icon"><Icon size={25} strokeWidth={1.7} /></span><span className="service-showcase-number">0{index + 1}</span>
      <small>{service.category}</small><h2>{service.title}</h2><p>{service.summary}</p><span className="service-showcase-link">Explore service <ArrowUpRight size={16} /></span>
    </Link></Reveal>;
  })}</div>;
}

function AboutTestimonials({ items }) {
  // Testimonials ko teen-teen ke pages mein rotate karta hai; hover/focus par autoplay rukta hai.
  const [activePage, setActivePage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pageCount = Math.ceil(items.length / 3);
  useEffect(() => {
    setActivePage((page) => pageCount ? page % pageCount : 0);
  }, [pageCount]);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    if (pageCount < 2 || paused || reducedMotion) return undefined;
    const timer = window.setInterval(() => setActivePage((page) => (page + 1) % pageCount), 8000);
    return () => window.clearInterval(timer);
  }, [pageCount, paused, reducedMotion]);
  const move = (direction) => setActivePage((page) => (page + direction + pageCount) % pageCount);
  const visibleItems = items.slice(activePage * 3, activePage * 3 + 3);
  return <section className="about-testimonials-section" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}><div className="container">
    <div className="about-testimonials-heading"><div><span className="eyebrow">Voices from our partnerships</span><h2>Our customers <em>say it best.</em></h2><p>Thoughtful work is built together. Here is what our customers have shared.</p></div>
      {pageCount > 1 && <div className="about-testimonial-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous testimonials"><ArrowLeft size={18} /></button><button type="button" onClick={() => move(1)} aria-label="Next testimonials"><ArrowRight size={18} /></button></div>}
    </div>
    <p className="sr-only" aria-live={paused ? "polite" : "off"}>Showing testimonials {activePage * 3 + 1} to {Math.min((activePage + 1) * 3, items.length)} of {items.length}.</p>
    <div className="about-testimonial-grid" key={activePage}>{visibleItems.map((item, index) => <Reveal className="about-testimonial-reveal" key={item._id}><article className="about-testimonial-card" style={{ "--testimonial-index": index }}><span className="about-quote-mark" aria-hidden="true">&#8220;</span><p>{item.summary || item.description}</p><footer>{item.image ? <img src={assetUrl(item.image)} alt="" loading="lazy" /> : <span className="about-testimonial-avatar">{(item.title || "C").trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>}<span><strong>{item.title}</strong>{(item.role || item.company) && <small>{[item.role, item.company].filter(Boolean).join(" · ")}</small>}</span><i className="about-testimonial-spark" /></footer></article></Reveal>)}</div>
  </div></section>;
}
function CTA({ title = "Have a meaningful challenge to solve?", copy = "Tell us what you’re working on. We’ll help you find a practical next step.", action = "Start a conversation", to = "/contact" }) {
  // Pages ke neeche same call-to-action ko configurable text/link ke saath reuse karte hain.
  return <section className="cta-panel container"><div className="cta-glow" /><div><span className="eyebrow">Let’s make it real</span><h2>{title}</h2><p>{copy}</p></div><Link className="button button-light" to={to}>{action} <ArrowUpRight size={16} /></Link></section>;
}

function PromoPlatformIcon({ name }) {
  // Social/contact promo tiles ke liye matching inline icon select karta hai.
  if (name === "Instagram") return <svg viewBox="0 0 48 48" aria-label={name}><defs><linearGradient id="instagram-gradient" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#ffd45b"/><stop offset=".48" stopColor="#f04474"/><stop offset="1" stopColor="#8a48c8"/></linearGradient></defs><rect x="5" y="5" width="38" height="38" rx="11" fill="url(#instagram-gradient)"/><rect x="13" y="13" width="22" height="22" rx="7" fill="none" stroke="white" strokeWidth="3"/><circle cx="24" cy="24" r="5" fill="none" stroke="white" strokeWidth="3"/><circle cx="32" cy="16" r="2" fill="white"/></svg>;
  if (name === "WhatsApp") return <svg viewBox="0 0 48 48" aria-label={name}><circle cx="24" cy="23" r="18" fill="#25D366"/><path d="M14 38l2.2-6.1A16 16 0 1 1 22 39.7L14 42z" fill="none" stroke="#25D366" strokeWidth="2.2"/><path d="M19 15c-.7-.8-1.6-.7-2.2-.2-1.3 1.1-1.8 2.3-1.6 4.1.5 4.8 6.6 11.1 11.8 12.2 2 .4 3.7-.4 4.8-2 .5-.7.4-1.7-.4-2.2l-3.6-2c-.7-.4-1.4-.2-1.9.4l-1.3 1.5c-2.6-1.2-4.6-3.2-5.7-5.8l1.3-1.5c.5-.6.6-1.3.2-1.9z" fill="white"/></svg>;
  if (name === "LinkedIn") return <svg viewBox="0 0 48 48" aria-label={name}><rect x="4" y="4" width="40" height="40" rx="5" fill="#0A66C2"/><path fill="white" d="M13 19h5v16h-5zm2.5-7a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8M21 19h4.8v2.2h.1c.7-1.3 2.3-2.7 4.8-2.7 5.1 0 6.1 3.3 6.1 7.6V35h-5v-7.9c0-1.9 0-4.3-2.6-4.3s-3 2-3 4.2V35h-5z"/></svg>;
  return <svg viewBox="0 0 48 48" aria-label="Google Maps"><path d="M24 4C14.6 4 8 11.2 8 20c0 11.6 16 25 16 25s16-13.4 16-25C40 11.2 33.4 4 24 4z" fill="#4285F4"/><path d="M24 4C17.2 4 11.7 7.8 9.2 13.3l10.2 8.1 9.8-13.9A17 17 0 0 0 24 4z" fill="#34A853"/><path d="M8 20c0 3.2 1.1 6.5 2.9 9.7l11.2-8.8-12.9-7.6A16.6 16.6 0 0 0 8 20z" fill="#FBBC04"/><path d="M10.9 29.7C16 38.4 24 45 24 45s9.1-7.6 13.5-16.1L24 21z" fill="#EA4335"/><circle cx="24" cy="20" r="6.5" fill="white"/><circle cx="24" cy="20" r="3.3" fill="#4285F4"/></svg>;
}

function technologyIconFor(category = "") {
  // API se aayi category ke naam ke basis par suitable icon choose karta hai.
  const value = category.toLowerCase();
  if (value.includes("mobile")) return Smartphone;
  if (value.includes("design")) return Palette;
  if (value.includes("ai") || value.includes("intelligence")) return Sparkles;
  if (value.includes("security")) return ShieldCheck;
  if (value.includes("creative") || value.includes("video")) return Video;
  if (value.includes("web") || value.includes("development")) return Code2;
  return Layers3;
}

function TechnologyShowcase({ items }) {
  // Technology cards ko carousel banata hai; reduced-motion preference aur focus/hover ko respect karta hai.
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    if (paused || reducedMotion || items.length < 2) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex((index) => (index + 1) % items.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [items.length, paused, reducedMotion]);
  useEffect(() => {
    setActiveIndex((index) => items.length ? index % items.length : 0);
  }, [items.length]);
  const move = (direction) => setActiveIndex((index) => (index + direction + items.length) % items.length);
  const positionFor = (index) => {
    if (index === activeIndex) return "active";
    if (index === (activeIndex - 1 + items.length) % items.length) return "previous";
    if (index === (activeIndex + 1) % items.length) return "next";
    return "hidden";
  };
  return <div className="tech-showcase" role="region" aria-label="Technology capabilities carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
    <div className="tech-stage" aria-live={paused ? "polite" : "off"}>{items.map((item, index) => {
      const Icon = technologyIconFor(item.category);
      const position = positionFor(index);
      return <article className={`tech-slide tech-slide-${position}`} key={item._id} aria-hidden={position !== "active"}>
        <span className="tech-slide-icon"><Icon size={25} strokeWidth={1.8} /></span>
        <span className="eyebrow">{item.category || "Technology"}</span>
        <h3>{item.title}</h3>
        <p>{item.summary || item.description || "Part of our toolkit for thoughtful digital products."}</p>
      </article>;
    })}</div>
    {items.length > 1 && <div className="tech-showcase-controls">
      <button type="button" onClick={() => move(-1)} aria-label="Previous technology"><ArrowLeft size={17} /></button>
      <span className="sr-only">{activeIndex + 1} of {items.length} technologies</span>
      <span aria-hidden="true">{String(activeIndex + 1).padStart(2, "0")} <i /> {String(items.length).padStart(2, "0")}</span>
      <button type="button" onClick={() => move(1)} aria-label="Next technology"><ArrowRight size={17} /></button>
    </div>}
  </div>;
}

function InteractiveValueCard({ Icon, title, copy }) {
  const handlePointerMove = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateX = ((y - 50) / 50) * -2.5;
    const rotateY = ((x - 50) / 50) * 3;
    card.style.setProperty("--pointer-x", `${x}%`);
    card.style.setProperty("--pointer-y", `${y}%`);
    card.style.setProperty("--card-rotate-x", `${rotateX}deg`);
    card.style.setProperty("--card-rotate-y", `${rotateY}deg`);
  };
  const resetPointer = (event) => {
    const card = event.currentTarget;
    card.style.setProperty("--pointer-x", "50%");
    card.style.setProperty("--pointer-y", "35%");
    card.style.setProperty("--card-rotate-x", "0deg");
    card.style.setProperty("--card-rotate-y", "0deg");
  };
  return <article className="it-value-card" onPointerMove={handlePointerMove} onPointerLeave={resetPointer}>
    <span className="icon-tile"><Icon size={21} /></span><h3>{title}</h3><p>{copy}</p>
  </article>;
}

// Home carousel ka fallback; published technology records milne par API list prefer hoti hai.
const homeTechnologyCatalog = [
  { _id: "react", title: "React", category: "Frontend", summary: "Fast, accessible interfaces for responsive web products." },
  { _id: "nextjs", title: "Next.js", category: "Frontend", summary: "Production-ready web experiences with strong performance foundations." },
  { _id: "nodejs", title: "Node.js", category: "Backend", summary: "Scalable APIs and connected application services." },
  { _id: "typescript", title: "TypeScript", category: "Languages", summary: "Safer, maintainable code across complex products." },
  { _id: "python", title: "Python", category: "Data & AI", summary: "AI workflows, automation and data-driven capabilities." },
  { _id: "mongodb", title: "MongoDB", category: "Databases", summary: "Flexible data storage shaped around product needs." },
  { _id: "postgresql", title: "PostgreSQL", category: "Databases", summary: "Reliable structured data for critical applications." },
  { _id: "aws", title: "AWS", category: "Cloud", summary: "Secure, scalable infrastructure for modern delivery." },
  { _id: "docker", title: "Docker", category: "DevOps", summary: "Consistent environments from development to deployment." },
  { _id: "figma", title: "Figma", category: "Design", summary: "Collaborative interfaces, prototypes and design systems." }
];

function AnimatedHeroTitle({ title, highlightFrom }) {
  const words = title.trim().split(/\s+/);
  const highlightStart = highlightFrom ?? Math.max(words.length - 2, 0);
  const moveWord = (event) => {
    const word = event.currentTarget;
    const rect = word.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    word.style.setProperty("--font-shift-x", `${x * 8}px`);
    word.style.setProperty("--font-shift-y", `${y * 6}px`);
    word.style.setProperty("--font-tilt", `${x * 2.5}deg`);
  };
  const resetWord = (event) => {
    const word = event.currentTarget;
    word.style.setProperty("--font-shift-x", "0px");
    word.style.setProperty("--font-shift-y", "0px");
    word.style.setProperty("--font-tilt", "0deg");
  };
  return <h1 aria-label={title}>
    {words.map((word, index) => <span className={index >= highlightStart ? "hero-title-highlight" : "hero-title-word"} key={`${word}-${index}`} style={{ "--word-index": index }}><span className="hero-title-cursor" onPointerMove={moveWord} onPointerLeave={resetWord}>{word}</span></span>)}
  </h1>;
}

function SectionParticles({ variant = "blue" }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.parentElement;
    if (!canvas || !section) return undefined;
    const context = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -1000, y: -1000, active: false };
    const palette = variant === "violet"
      ? [[172, 113, 255], [89, 205, 255]]
      : variant === "cyan"
        ? [[95, 225, 255], [168, 139, 255]]
        : [[109, 150, 255], [204, 127, 255]];
    const particles = Array.from({ length: 46 }, (_, index) => ({
      x: (index * 71 + 13) % 100,
      y: (index * 43 + 9) % 100,
      size: index % 8 === 0 ? 2.1 : index % 3 === 0 ? 1.4 : .85,
      depth: .35 + ((index * 17) % 65) / 100,
      phase: index * .71
    }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let start = performance.now();
    const resize = () => {
      const rect = section.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const move = (event) => {
      const rect = section.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.y >= -80 && pointer.y <= rect.height + 80 && pointer.x >= -80 && pointer.x <= rect.width + 80;
    };
    const leave = () => { pointer.active = false; };
    const draw = (now) => {
      const time = reducedMotion.matches ? 0 : now - start;
      context.clearRect(0, 0, width, height);
      const glowX = pointer.active ? pointer.x : width * .62;
      const glowY = pointer.active ? pointer.y : height * .42;
      const glow = context.createRadialGradient(glowX, glowY, 0, glowX, glowY, Math.max(width, height) * .45);
      glow.addColorStop(0, `rgba(${palette[0].join(",")}, .13)`);
      glow.addColorStop(.52, `rgba(${palette[1].join(",")}, .045)`);
      glow.addColorStop(1, "rgba(4, 5, 15, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
      const points = particles.map((particle) => {
        const driftX = reducedMotion.matches ? 0 : Math.sin(time * .00028 + particle.phase) * 8;
        const driftY = reducedMotion.matches ? 0 : Math.cos(time * .00038 + particle.phase) * 7;
        const distanceX = pointer.active ? pointer.x - (width * particle.x / 100) : 0;
        const distanceY = pointer.active ? pointer.y - (height * particle.y / 100) : 0;
        const influence = pointer.active ? Math.max(0, 1 - Math.hypot(distanceX, distanceY) / 230) : 0;
        return { x: width * particle.x / 100 + driftX + distanceX * influence * .035 * particle.depth, y: height * particle.y / 100 + driftY + distanceY * influence * .035 * particle.depth, particle, influence };
      });
      points.forEach((point, index) => {
        points.slice(index + 1, index + 5).forEach((other) => {
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance < 150) {
            context.strokeStyle = `rgba(${palette[1].join(",")}, ${Math.max(0, .105 - distance / 2200)})`;
            context.lineWidth = .65;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(other.x, other.y);
            context.stroke();
          }
        });
        if (point.influence > .08) {
          context.strokeStyle = `rgba(${palette[0].join(",")}, ${point.influence * .22})`;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }
        const pulse = reducedMotion.matches ? .3 : .22 + (Math.sin(time * .0018 + point.particle.phase) + 1) * .13;
        const alpha = pulse + point.influence * .45;
        context.fillStyle = `rgba(${palette[index % 2].join(",")}, ${alpha})`;
        context.shadowColor = context.fillStyle;
        context.shadowBlur = point.influence > .08 ? 12 : 5;
        context.beginPath();
        context.arc(point.x, point.y, point.particle.size + point.influence * 1.2, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      });
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(section);
    resize();
    window.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", leave, { passive: true });
    draw(start);
    return () => { window.cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("pointermove", move); section.removeEventListener("pointerleave", leave); };
  }, [variant]);
  return <canvas ref={canvasRef} className="section-particle-canvas" aria-hidden="true" />;
}

export function HomePage() {
  // Homepage copy/SEO aur technologies load hote hain; hero copy ka built-in fallback bhi available hai.
  const [home, setHome] = useState({ item: null });
  useEffect(() => { api("/public/pages/home").then(({ item }) => setHome({ item })).catch(() => setHome({ item: null })); }, []);
  useSeo(home.item?.metadata?.title || "Technology that moves ideas forward", home.item?.metadata?.description || home.item?.summary || "Modern web, mobile, AI, cloud and cybersecurity technology for ambitious teams.");
  const heroTitle = home.item?.title && !["Technology that moves your ideas forward.", "Build what’s next with confidence.", "Build whatâ€™s next with confidence."].includes(home.item.title)
    ? home.item.title
    : "Build what's next with confidence.";
  const defaultHomeSummary = "We bring product thinking, design and engineering together to turn ambitious plans into useful digital experiences.";
  const heroDescription = home.item?.description || (home.item?.summary && home.item.summary !== defaultHomeSummary
    ? home.item.summary
    : "We combine web, mobile, cloud, AI and security expertise to turn complex requirements into fast, useful and scalable digital products.");
  const technologies = usePublic("technologies");
  const technologyItems = technologies.items.length
    ? [...technologies.items].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    : homeTechnologyCatalog;
  return <>
    <section className="hero-section hero-home home-tech-hero">
      <SectionParticles variant="violet" />
      <div className="hero-space-scene" aria-hidden="true"><span className="hero-space-grid" /><span className="hero-space-star hero-space-star-one" /><span className="hero-space-star hero-space-star-two" /><span className="hero-space-star hero-space-star-three" /></div>
      <div className="hero-light-columns" aria-hidden="true" />
      <div className="hero-tech-orbit" aria-hidden="true">
        <span className="hero-tech-ring hero-tech-ring-one" />
        <span className="hero-tech-ring hero-tech-ring-two" />
        <span className="hero-tech-core"><Code2 size={34} /></span>
        {[Code2, Palette, Smartphone, Sparkles, ShieldCheck, Globe2].map((Icon, index) => <span className={`hero-tech-node hero-tech-node-${index + 1}`} key={index}><Icon size={18} /></span>)}
      </div>
      <div className="hero-copy hero-home-copy">
        <div className="hero-kicker"><span className="status-dot" /> Latest UI · All components</div>
        <AnimatedHeroTitle title={heroTitle} />
        <p>{heroDescription}</p>
        <div className="hero-actions"><Link className="button" to="/technologies">View my work <ArrowUpRight size={17} /></Link><Link className="button button-quiet" to="/contact">Let's connect <ArrowRight size={16} /></Link></div>
      </div>
    </section>
    <section className="intro-section container" id="intro"><SectionParticles variant="cyan" /><Reveal><div className="intro-statement"><span className="eyebrow">The right stack, the right outcome</span><h2>From interface to infrastructure, <em>everything connects.</em></h2></div><div className="intro-aside"><p>Our team chooses technologies around real product goals - keeping performance, accessibility, security and long-term maintainability at the centre.</p><Link className="text-link" to="/technologies">View our technology capabilities <ArrowUpRight size={16} /></Link></div></Reveal></section>
    <section className="technology-band"><SectionParticles variant="blue" /><div className="container"><Reveal className="technology-band-heading"><span className="eyebrow">Technology that delivers</span><h2>Built with a modern, secure <em>technology stack.</em></h2><p>We choose proven tools around every product goal - from interfaces and mobile apps to cloud systems, AI and cybersecurity.</p></Reveal><div className="technology-orbital-art" aria-hidden="true"><span className="technology-orbit-ring" /><i /><b />{technologyItems.slice(0, 6).map((item, index) => { const Icon = technologyIconFor(item.category); const angle = (index / Math.min(technologyItems.length, 6)) * Math.PI * 2; return <span className="technology-orbit-node" key={item._id} style={{ "--node-x": `${Math.cos(angle) * 43}%`, "--node-y": `${Math.sin(angle) * 36}%`, "--node-delay": `${index * -0.55}s` }}><span className="technology-orbit-node-face"><Icon size={20} strokeWidth={1.8} /></span></span>; })}</div>{technologies.loading && <PageState state={technologies} noun="technologies" showEmpty={false} />}{!technologies.loading && (technologyItems.length ? <TechnologyShowcase items={technologyItems} /> : <p className="quiet-note">Approved technology capabilities will appear here when published.</p>)}<Link className="tech-explore-button" to="/technologies">Explore technologies <span><ArrowUpRight size={16} /></span></Link></div></section>
    <section className="home-tech-grid-section"><SectionParticles variant="violet" /><div className="container"><SectionHeading eyebrow="Technology for business" title="Digital foundations made for real work." copy="A connected technology approach helps products perform today and evolve confidently tomorrow." /><div className="it-value-grid">
      {[
        [Code2, "Software and product engineering", "We plan and build websites, mobile apps, and digital products around the needs of your customers and team."],
        [Sparkles, "Practical AI and automation", "We explore where AI and automation can simplify repetitive workflows and support better day-to-day decisions."],
        [ShieldCheck, "Security-minded delivery", "We consider privacy, access, and common security risks as part of designing and building digital experiences."]
      ].map(([Icon, title, copy]) => <Reveal className="it-value-reveal" key={title}><InteractiveValueCard Icon={Icon} title={title} copy={copy} /></Reveal>)}
    </div><Link className="text-link it-value-link" to="/contact">Discuss your project <ArrowUpRight size={16} /></Link></div></section>
    <section className="process-section"><SectionParticles variant="blue" /><div className="container"><SectionHeading eyebrow="How we work" title="A clear path from idea to impact." copy="Small, collaborative steps make complex work easier to navigate." /><div className="process-grid">{[
      ["01", "Discover", "Understand the people, goals and constraints behind the opportunity."],
      ["02", "Shape", "Align on a plan, experience and technical approach that fits."],
      ["03", "Build", "Deliver in focused increments, with quality and feedback built in."],
      ["04", "Evolve", "Launch thoughtfully and keep improving as needs change."]
    ].map(([number, title, copy]) => <Reveal className="process-step" key={number}><span>{number}</span><div className="process-line" /><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div></section>
  </>;
}

export function AboutPage() {
  // About copy, team aur testimonials laata hai; missing profile copy ke liye built-in content use hota hai.
  const [page, setPage] = useState({ item: null });
  useSeo(page.item?.metadata?.title || "About InnoVixus", page.item?.metadata?.description || "Meet InnoVixus: a digital product and technology partner bringing design, engineering and practical AI together.");
  useEffect(() => { api("/public/pages/about").then((result) => setPage({ item: result.item })).catch(() => setPage({ item: null })); }, []);
  const team = usePublic("team");
  const testimonials = usePublic("testimonials");
  const content = page.item;
  return <>
    <section className="about-hero container"><SectionParticles variant="violet" />
      <div className="hero-space-scene about-hero-space-scene" aria-hidden="true"><span className="hero-space-grid" /><span className="hero-space-orbit hero-space-orbit-one" /><span className="hero-space-orbit hero-space-orbit-two" /><span className="hero-space-planet"><i /><b /></span><span className="hero-space-star hero-space-star-one" /><span className="hero-space-star hero-space-star-two" /><span className="hero-space-star hero-space-star-three" /></div>
      <div className="hero-light-columns" aria-hidden="true" />
      <div className="about-hero-copy">
        <span className="eyebrow"><i className="about-live-dot" /> Who we are · InnoVixus</span>
        <AnimatedHeroTitle title="Meet the people behind your next big idea." highlightFrom={4} />
        <p>We are an IT and digital product company helping businesses turn ideas into websites, apps and creative, secure software. Our team brings design and engineering together from the first conversation through launch and beyond.</p>
        <div className="about-hero-actions"><Link className="button" to="/contact">Talk to our team <ArrowUpRight size={17} /></Link><a className="button button-quiet" href="#about-approach">See how we work <ArrowRight size={16} /></a></div>
        <div className="about-hero-caption"><span /> Digital products, designed and built around your goals</div>
      </div>
      <div className="about-hero-scroll" aria-hidden="true"><span>GET TO KNOW US</span><i /></div>
    </section>
    <section className="about-story-section" id="about-story"><div className="container about-story-grid"><Reveal className="about-story-heading"><span className="eyebrow">Our point of view</span><h2>{content?.title || "Good technology starts with understanding the work."}</h2><span className="about-story-rule" /></Reveal><Reveal className="about-story-copy">{content?.summary && <p>{content.summary}</p>}<p>{content?.description || "Every business has its own customers, constraints and ambitions. We take time to understand those details before choosing a design or technology, then shape a practical path from the first idea to a product people can use."}</p>{content?.body && <p>{content.body}</p>}{content?.image && <img className="detail-cover" src={assetUrl(content.image)} alt="" loading="lazy" />}<Link className="text-link" to="/contact">Explore an idea with us <ArrowUpRight size={16} /></Link></Reveal></div></section>
    {(content?.mission || content?.vision) && <section className="mission-vision-section"><div className="container mission-vision-grid">{content.mission && <Reveal className="mission-vision-reveal"><article className="mission-vision-card"><span className="eyebrow">Our mission</span><p>{content.mission}</p></article></Reveal>}{content.vision && <Reveal className="mission-vision-reveal"><article className="mission-vision-card"><span className="eyebrow">Our vision</span><p>{content.vision}</p></article></Reveal>}</div></section>}
    <section className="about-services-section"><div className="container"><SectionHeading eyebrow="What we bring together" title="A connected team for digital work." copy="Bring the right mix of design and technology together around the outcome you need." /><div className="about-service-grid">{aboutCapabilities.map(({ title, category, copy, icon: Icon }, index) => <Reveal className="about-service-reveal" key={title}><article className="about-service-card"><div className="about-service-meta"><span className="about-service-icon"><Icon size={20} /></span><span className="about-service-category">{category}</span></div><span className="about-service-index">0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article></Reveal>)}</div></div></section>
    <section className="about-approach-section" id="about-approach"><div className="container"><SectionHeading eyebrow="How we work" title="Clear steps. Shared momentum." copy="The right process makes complex digital work easier to understand, shape and deliver." /><div className="about-approach-grid">{[
      ["01", "Listen", "We learn about your goals, customers, current tools and the constraints the work needs to fit."],
      ["02", "Shape", "We turn what we learn into a clear scope, useful priorities and a design and technology direction."],
      ["03", "Build", "We develop in considered steps, share progress and use feedback to keep the work on course."],
      ["04", "Improve", "We help you prepare for launch and identify the next improvements as your needs evolve."]
    ].map(([number, title, copy]) => <Reveal className="about-approach-step" key={number}><span className="about-approach-number">{number}</span><div className="about-approach-line"><i /></div><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div></section>
    <section className="values-section about-values-section"><div className="container"><SectionHeading eyebrow="What guides us" title="The principles behind the work." copy="Good outcomes come from how we think, communicate and take responsibility along the way." /><div className="values-grid">{[
      ["Start with people", "Understand who the product is for and what would make their experience better."],
      ["Keep it practical", "Choose a clear path that fits the goal, budget and real-world constraints."],
      ["Build with care", "Give quality, accessibility, privacy and security attention throughout the process."],
      ["Stay collaborative", "Share context early, invite feedback and take ownership of the outcome together."]
    ].map(([title, copy], i) => <Reveal className="value-card" key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div></section>
    {!testimonials.loading && !testimonials.error && testimonials.items.length > 0 && <AboutTestimonials items={testimonials.items} />}
    {!team.loading && team.items.length > 0 && <section className="about-team-section"><div className="container"><SectionHeading eyebrow="Our people" title="Meet the people behind the work." copy="A thoughtful mix of perspectives turns good ideas into better digital experiences." /><div className="team-grid">{team.items.map((person) => <Reveal className="team-card" key={person._id}>{person.image && <img src={assetUrl(person.image)} alt="" loading="lazy" />}<span>{person.role}</span><h3>{person.title}</h3><p>{person.summary}</p></Reveal>)}</div></div></section>}
  </>;
}
export function ServicesPage() {
  // Published services CMS se load karta hai aur delivery process ke saath showcase karta hai.
  useSeo("Services | InnoVixus", "Explore InnoVixus web, mobile, software, AI, design, security and commerce services.");
  const state = usePublic("services");
  useEffect(() => {
    const hero = document.querySelector(".services-hero");
    if (!hero) return undefined;
    const move = (event) => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--services-pointer-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
      hero.style.setProperty("--services-pointer-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  const services = (state.items.length ? state.items : serviceCatalog).map((service) => ({
    ...service,
    icon: service.icon || serviceIcons[service.slug] || Layers3
  }));
  return <><section className="hero-section hero-home services-hero"><div className="services-hero-shape services-hero-shape-one" /><div className="services-hero-shape services-hero-shape-two" /><div className="services-hero-lattice" /><div className="hero-copy hero-home-copy"><span className="hero-kicker"><i className="status-dot" /> InnoVixus services</span><h1>Digital services that <span>move your business forward.</span></h1><p>From a first website to connected software and intelligent automation, we bring the right design and technology together for the next step in your business.</p><div className="hero-actions"><a className="button" href="#service-list">Explore our services <ArrowDown size={17} /></a><Link className="button button-quiet" to="/contact">Talk to our team <ArrowUpRight size={16} /></Link></div></div></section><section className="services-overview-section" id="service-list"><div className="container"><SectionHeading eyebrow="What we build" title="The right capability for the work ahead." copy="Choose a service to see what it includes, how we approach it and the outcomes it can support." /><PageState state={state} noun="services" showEmpty={false} />{!state.loading && <ServiceShowcase items={services} />}</div></section><section className="process-section services-process"><div className="container"><SectionHeading eyebrow="How we deliver" title="Clear thinking from first idea to launch." copy="Every engagement follows a practical process that keeps decisions visible and progress moving." /><ProcessList /></div></section><CTA title="Ready to shape your next digital product?" copy="Tell us what you want to build and we will help find a clear, practical way forward." action="Request a quote" to="/quote" /></>;
}

function ProcessList() {
  // Delivery ke stages ko numbered reusable steps mein dikhata hai.
  return <div className="process-grid">{[
    ["01", "Discovery", "Goals, users and constraints."], ["02", "Planning", "A clear scope and delivery path."],
    ["03", "Design", "Flows and interfaces shaped with care."], ["04", "Development", "Tested, maintainable implementation."],
    ["05", "Quality", "Real-device validation and refinement."], ["06", "Launch", "A considered release and handover."],
    ["07", "Support", "Ongoing care as the product evolves."]
  ].map(([n, title, copy]) => <div className="process-step" key={n}><span>{n}</span><div className="process-line" /><h3>{title}</h3><p>{copy}</p></div>)}</div>;
}

export function ServiceDetailPage() {
  // Published service ko API se dhoondhta hai; fallback sirf API error par use hota hai.
  const { slug } = useParams();
  const state = usePublic("services");
  const defaultItem = serviceCatalog.find((entry) => entry.slug === slug);
  const hasPublishedServices = state.items.length > 0;
  const item = state.items.find((entry) => entry.slug === slug) || (!hasPublishedServices && (state.error || !state.loading) ? defaultItem : null);
  useSeo(item?.metadata?.title || item?.title || "Service details", item?.metadata?.description || item?.summary);
  if (state.loading && !item) return <main className="container detail-state"><StateMessage loading /></main>;
  if (!item) return <NotFoundPage />;
  const Icon = item.icon || Layers3;
  return <><section className="service-detail-hero"><div className="container"><Link className="back-link" to="/services"><ArrowLeft size={15} /> All services</Link><span className="eyebrow">{item.category || "Digital service"}</span><div className="service-detail-hero-grid"><div><h1>{item.title}</h1><p>{item.summary || item.description}</p><Link className="button" to="/quote">Discuss this service <ArrowUpRight size={16} /></Link></div><div className="service-detail-art" aria-hidden="true"><Icon size={68} strokeWidth={1.25} /><i /><b /></div></div></div></section><section className="detail-layout container service-detail-layout"><article className="detail-main">{item.image && <img className="detail-cover" src={assetUrl(item.image)} alt="" loading="lazy" />}<span className="eyebrow">About this service</span><h2>Built around the way your business works.</h2><p>{item.description}</p>{item.body && <TextContent text={item.body} />}{item.faqs?.length > 0 && <FaqList items={item.faqs} />}</article><aside className="detail-aside service-detail-includes"><span className="eyebrow">What is included</span><h3>Focused deliverables, shaped together.</h3><ul>{(item.includes || ["Discovery and practical planning", "Design and technical delivery", "Testing, launch and handover support"]).map((entry) => <li key={entry}><Check size={16} /> {entry}</li>)}</ul></aside></section><section className="service-outcome-section"><div className="container"><span className="eyebrow">The outcome</span><h2>{item.outcomes || "A considered digital solution with a clear purpose and room to grow."}</h2></div></section><CTA title={`Let’s talk about ${item.title.toLowerCase()}.`} action="Start a conversation" /></>;
}

// Technology categories ko capability-card icons se map karta hai.
const capabilityIcons = {
  "web development": Code2,
  "mobile development": Smartphone,
  design: Palette,
  "artificial intelligence": Sparkles,
  security: ShieldCheck,
  creative: Video
};

function TechnologyCards({ items }) {
  // Technology capability cards ko continuous visual track ke liye duplicate set ke saath render karta hai.
  const renderCard = (item, index, duplicate = false) => {
    const Icon = capabilityIcons[item.category?.toLowerCase()] || Layers3;
    return <div className="capability-card-wrap" key={`${item._id}-${duplicate ? "copy" : "main"}`} aria-hidden={duplicate || undefined}>
      <article className="capability-card">
        <div className="capability-card-top"><span className="icon-tile"><Icon size={20} /></span><span className="capability-index">{String(index + 1).padStart(2, "0")}</span></div>
        <span className="eyebrow">{item.category || "Capability"}</span>
        <h2>{item.title}</h2>
        {item.summary && <p>{item.summary}</p>}
      </article>
    </div>;
  };
  return <div className="technology-carousel">
    <div className="technology-track">
      <div className="technology-track-set">{items.map((item, index) => renderCard(item, index))}</div>
      <div className="technology-track-set" aria-hidden="true">{items.map((item, index) => renderCard(item, index, true))}</div>
    </div>
  </div>;
}

export function TechnologiesPage() {
  // Capabilities ka overview dikhata hai aur published API technologies ko fallback stack ke saath mix karta hai.
  useSeo("Technologies", "Modern web, mobile, AI, cloud, cybersecurity and DevOps technologies for secure digital products.");
  const state = usePublic("technologies");
  const capabilities = [
    { title: "Web Development", category: "Frontend", icon: Code2, copy: "Fast, accessible and responsive websites and web applications built for customers and business teams.", tools: "React · Next.js · JavaScript · TypeScript" },
    { title: "Mobile Development", category: "Mobile", icon: Smartphone, copy: "High-quality Android and iOS experiences, cross-platform products and dependable app integrations.", tools: "React Native · Flutter · iOS · Android" },
    { title: "Backend & APIs", category: "Server", icon: Layers3, copy: "Secure, maintainable APIs and application services with clear architecture and smooth integrations.", tools: "Node.js · Express · Python · REST · GraphQL" },
    { title: "Cloud & DevOps", category: "Infrastructure", icon: Globe2, copy: "Scalable cloud environments, automated releases and reliable infrastructure for continuous delivery.", tools: "AWS · Azure · Docker · Kubernetes · CI/CD" },
    { title: "AI & Data", category: "Intelligence", icon: Sparkles, copy: "Practical AI features, automation and data solutions connected to real business workflows.", tools: "Python · OpenAI · Automation · Analytics" },
    { title: "Cybersecurity", category: "Protection", icon: ShieldCheck, copy: "Security-minded development, access control, data protection and regular technical hardening.", tools: "OAuth · Encryption · Security reviews · OWASP" },
    { title: "UI/UX & Design", category: "Experience", icon: Palette, copy: "Research-led interfaces, prototypes and design systems that make digital products clear and consistent.", tools: "Figma · Design systems · Prototyping · Accessibility" },
    { title: "Data & Storage", category: "Data", icon: Layers3, copy: "Flexible and reliable data models, reporting systems and integrations shaped around product requirements.", tools: "MongoDB · PostgreSQL · Redis · Data APIs" }
  ];
  const stack = state.items.length ? state.items : [
    { _id: "t1", title: "React", category: "Frontend", summary: "Reusable interfaces for fast and interactive digital experiences." },
    { _id: "t2", title: "Next.js", category: "Frontend", summary: "Production-ready web applications with strong performance foundations." },
    { _id: "t3", title: "Node.js", category: "Backend", summary: "Scalable APIs and connected application services." },
    { _id: "t4", title: "Python", category: "AI & Data", summary: "Automation, data workflows and practical AI capabilities." },
    { _id: "t5", title: "MongoDB", category: "Database", summary: "Flexible document storage for evolving product requirements." },
    { _id: "t6", title: "PostgreSQL", category: "Database", summary: "Reliable structured data for critical business applications." },
    { _id: "t7", title: "AWS", category: "Cloud", summary: "Secure cloud infrastructure built for scale and resilience." },
    { _id: "t8", title: "Docker", category: "DevOps", summary: "Consistent environments from development through deployment." },
    { _id: "t9", title: "Figma", category: "Design", summary: "Collaborative interface design, prototypes and design systems." },
    { _id: "t10", title: "GitHub Actions", category: "DevOps", summary: "Automated testing and dependable delivery pipelines." }
  ];
  return <>
    <section className="technologies-hero"><SectionParticles variant="blue" />
      <div className="technologies-hero-grid" aria-hidden="true" />
      <div className="container technologies-hero-inner">
        <div className="technologies-hero-copy">
          <span className="hero-kicker"><i className="status-dot" /> Engineering foundation</span>
          <h1>Choose the right technology.<span>Build for what comes next.</span></h1>
          <p>We combine modern languages, trusted platforms and considered architecture to create digital products that are secure, scalable and practical to maintain.</p>
          <div className="hero-actions"><a className="button" href="#technology-capabilities">Explore capabilities <ArrowDown size={16} /></a><Link className="button button-quiet" to="/contact">Discuss your stack <ArrowUpRight size={16} /></Link></div>
        </div>
        <div className="technology-console" aria-label="Technology architecture preview">
          <div className="technology-console-bar"><span /><span /><span /><small>innovation / architecture</small></div>
          <div className="technology-console-body">
            <aside><span>01 <b>Interface</b></span><span>02 <b>Logic</b></span><span>03 <b>Data</b></span><span>04 <b>Cloud</b></span></aside>
            <div className="technology-console-stage" aria-hidden="true">
              <span className="console-layer console-layer-interface"><Code2 size={20} /><small>React / Next.js</small></span>
              <span className="console-layer console-layer-api"><Layers3 size={20} /><small>APIs / Services</small></span>
              <span className="console-layer console-layer-cloud"><Globe2 size={20} /><small>Cloud / DevOps</small></span>
              <i className="console-flow flow-one" /><i className="console-flow flow-two" /><i className="console-flow flow-three" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="technology-capabilities-section" id="technology-capabilities"><SectionParticles variant="cyan" />
      <div className="container">
        <SectionHeading eyebrow="Capabilities" title="Every layer of a modern digital product." copy="From first prototype to secure production systems, we bring the right expertise together around the outcome." />
        <div className="technology-capability-grid">{capabilities.map(({ title, category, icon: Icon, copy, tools }, index) => <Reveal className="technology-capability-reveal" key={title}><article className="technology-capability-card" style={{ "--capability-index": index }}><div className="technology-capability-top"><span className="technology-capability-icon"><Icon size={23} /></span><span>{String(index + 1).padStart(2, "0")}</span></div><small>{category}</small><h2>{title}</h2><p>{copy}</p><div className="technology-tools">{tools}</div></article></Reveal>)}</div>
      </div>
    </section>
    <section className="technology-stack-section"><SectionParticles variant="violet" />
      <div className="container">
        <Reveal className="technology-stack-heading"><span className="eyebrow">Our technology stack</span><h2>Proven tools.<span> Thoughtfully chosen.</span></h2><p>We select technologies for your team, timeline, security needs and long-term scale - not simply for trends.</p></Reveal>
        <div className="technology-stack-grid">{stack.map((item, index) => <Reveal className="technology-stack-card-wrap" key={item._id || item.title}><article className="technology-stack-card" style={{ "--stack-index": index }}><span>{String(index + 1).padStart(2, "0")}</span><small>{item.category || "Technology"}</small><h3>{item.title}</h3><p>{item.summary || item.description || "Part of our modern, maintainable delivery toolkit."}</p></article></Reveal>)}</div>
      </div>
    </section>
    <section className="technology-approach-section"><SectionParticles variant="blue" />
      <div className="container"><SectionHeading eyebrow="How we choose" title="Architecture follows the problem." copy="Technology decisions should be understandable, maintainable and directly connected to the value your product needs to create." /><div className="technology-approach-grid">{[
      ["01", "Understand", "We study users, workflows, integrations, constraints and the roadmap before recommending a stack."],
      ["02", "Design", "We define architecture, security boundaries and data flows that keep the product clear and scalable."],
      ["03", "Build", "We use maintainable code, reusable components and automated quality checks throughout delivery."],
      ["04", "Operate", "We prepare reliable deployments, monitoring and a practical handover so the product can keep evolving."]
    ].map(([number, title, copy]) => <Reveal className="technology-approach-card" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div>
    </section>
    <CTA title="Need a reliable technology partner?" copy="Share your idea, existing systems or technical challenge. We will help you define a clear and realistic technology direction." action="Start a conversation" />
  </>;
}

export function PortfolioPage() {
  // Filter state URL query mein rakhta hai, aur wahi filters API request mein bhejta hai.
  useSeo("Portfolio", "Selected product and technology case studies.");
  const [filters, setFilters] = useSearchParams();
  const category = filters.get("category") || "";
  const industry = filters.get("industry") || "";
  const technology = filters.get("technology") || "";
  const params = `?${new URLSearchParams({ ...(category && { category }), ...(industry && { industry }), ...(technology && { technology }) })}`;
  const state = usePublic("projects", params === "?" ? "" : params);
  const categories = [...new Set(state.items.map((item) => item.category).filter(Boolean))];
  const industries = [...new Set(state.items.map((item) => item.industry).filter(Boolean))];
  const technologies = [...new Set(state.items.flatMap((item) => item.technologies || []))];
  function setFilter(key, value) { const next = new URLSearchParams(filters); value ? next.set(key, value) : next.delete(key); setFilters(next, { replace: true }); }
  return <><PageIntro eyebrow="Selected work" title="The story behind the solution matters." lead="Explore published projects to see the questions, ideas and engineering behind each outcome. Only approved case studies appear here." /><section className="section-block container"><div className="filter-bar"><label>Service category<select value={category} onChange={(event) => setFilter("category", event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Industry<select value={industry} onChange={(event) => setFilter("industry", event.target.value)}><option value="">All industries</option>{industries.map((item) => <option key={item}>{item}</option>)}</select></label><label>Technology<select value={technology} onChange={(event) => setFilter("technology", event.target.value)}><option value="">All technologies</option>{technologies.map((item) => <option key={item}>{item}</option>)}</select></label></div><PageState state={state} noun="projects" showEmpty={false} />{!state.loading && !state.error && (state.items.length ? <ProjectCards items={state.items} /> : <p className="quiet-note">No published projects match these filters. Approved project stories will appear here.</p>)}</section><CTA /></>;
}

export function ProjectDetailPage() {
  // Published projects mein URL slug wala case study dhoondhkar uski detail render karta hai.
  const { slug } = useParams();
  const state = usePublic("projects");
  const item = state.items.find((entry) => entry.slug === slug);
  useSeo(item?.metadata?.title || item?.title || "Case study", item?.metadata?.description || item?.summary);
  if (state.loading || state.error) return <main className="container detail-state"><StateMessage loading={state.loading} error={state.error} onRetry={state.retry} /></main>;
  if (!item) return <NotFoundPage />;
  return <><div className="detail-hero container"><Link className="back-link" to="/portfolio"><ArrowLeft size={15} /> All work</Link><span className="eyebrow">{item.category || item.industry || "Case study"}</span><h1>{item.title}</h1><p>{item.summary}</p>{item.technologies?.length > 0 && <div className="tag-row">{item.technologies.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div><section className="detail-layout container"><article className="detail-main">{item.image || item.coverImage ? <img className="detail-cover" src={assetUrl(item.image || item.coverImage)} alt="" /> : <div className="detail-cover detail-cover-art"><div className="art-orbit" /><span>{item.title}</span></div>}{(item.media || []).length > 0 && <div className="project-gallery">{item.media.map((src) => <img src={assetUrl(src)} alt="" loading="lazy" key={src} />)}</div>}{(item.challenge || item.description) && <><span className="eyebrow">The challenge</span><TextContent text={item.challenge || item.description} /></>}{item.solution && <><span className="eyebrow">The solution</span><TextContent text={item.solution} /></>}{item.process && <><span className="eyebrow">Research & process</span><TextContent text={item.process} /></>}{item.features && <><span className="eyebrow">Features & technology</span><TextContent text={item.features} /></>}{item.outcome && <><span className="eyebrow">Outcome & lessons</span><TextContent text={item.outcome} /></>}{item.body && <TextContent text={item.body} />}</article><aside className="detail-aside"><span className="eyebrow">Project context</span>{item.industry && <p><strong>Industry</strong><br />{item.industry}</p>}{item.category && <p><strong>Service</strong><br />{item.category}</p>}{(item.links || []).map((link) => <a className="text-link" key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} <ArrowUpRight size={15} /></a>)}</aside></section><CTA /></>;
}

export function IndustriesPage() {
  // Published industries ki listing ke saath shared delivery process dikhata hai.
  useSeo("Industries", "Industries and delivery process.");
  const state = usePublic("industries");
  return <><PageIntro eyebrow="Industries" title="Technology that respects the context." lead="Every industry brings its own workflows, expectations and responsibilities. Start with the problem and the people closest to it." /><section className="section-block container"><PageState state={state} noun="industries" />{!state.loading && !state.error && <div className="industry-grid">{state.items.map((item, index) => <Reveal className="industry-card" key={item._id}><span>0{index + 1}</span><Globe2 size={20} /><h3>{item.title}</h3><p>{item.summary || item.description}</p></Reveal>)}</div>}</section><section className="process-section"><div className="container"><SectionHeading eyebrow="Delivery approach" title="From discovery to ongoing support." /><ProcessList /></div></section><CTA /></>;
}

export function InsightsPage() {
  // API se articles load karke title, summary, category aur tags par client-side search karta hai.
  const [search, setSearch] = useState("");
  const state = usePublic("blogs");
  useSeo("Insights", "Articles, ideas and updates from InnoVixus.");
  const filtered = state.items.filter((item) => `${item.title} ${item.summary} ${item.category} ${item.tags?.join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageIntro eyebrow="Insights" title="Good questions lead to better work." lead="Ideas, notes and practical perspectives from our team—published when they’re ready to be useful." /><section className="section-block container"><div className="insights-tools"><label className="search-field"><span className="sr-only">Search articles</span><input type="search" placeholder="Search articles…" value={search} onChange={(event) => setSearch(event.target.value)} /><span>⌕</span></label><span>{filtered.length} article{filtered.length === 1 ? "" : "s"}</span></div><PageState state={state} noun="articles" showEmpty={false} />{!state.loading && !state.error && (filtered.length ? <ArticleCards items={filtered} /> : <p className="quiet-note">No articles match your search.</p>)}</section><CTA /></>;
}

export function ArticleDetailPage() {
  // Slug se article select karta hai; loading/error aur missing article ke states bhi handle hote hain.
  const { slug } = useParams();
  const state = usePublic("blogs");
  const item = state.items.find((entry) => entry.slug === slug);
  useSeo(item?.metadata?.title || item?.title || "Article", item?.metadata?.description || item?.summary);
  if (state.loading || state.error) return <main className="container detail-state"><StateMessage loading={state.loading} error={state.error} onRetry={state.retry} /></main>;
  if (!item) return <NotFoundPage />;
  return <><article className="article-detail container"><Link className="back-link" to="/insights"><ArrowLeft size={15} /> All insights</Link><span className="eyebrow">{item.category || "Insights"}{item.author ? ` · ${item.author}` : ""}</span><h1>{item.title}</h1><p className="article-deck">{item.summary}</p>{item.coverImage && <img className="article-cover" src={assetUrl(item.coverImage)} alt="" />}{item.body && <TextContent text={item.body} />}</article><CTA /></>;
}

export function CareersPage() {
  // Open jobs load karta hai aur resume samet multipart application backend ko submit karta hai.
  useSeo("Careers", "Explore open roles and opportunities.");
  const state = usePublic("jobs");
  const [activeJob, setActiveJob] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", coverLetter: "", consent: false, resume: null });
  const [result, setResult] = useState({ loading: false, error: "", success: "" });
  async function submit(event) {
    event.preventDefault();
    setResult({ loading: true, error: "", success: "" });
    const body = new FormData();
    Object.entries({ ...form, job: activeJob }).forEach(([key, value]) => value !== null && body.append(key, value));
    try {
      const response = await api("/public/applications", { method: "POST", body });
      setResult({ loading: false, error: "", success: response.message });
      setForm({ name: "", email: "", phone: "", coverLetter: "", consent: false, resume: null });
      event.target.reset();
    } catch (error) {
      setResult({ loading: false, error: error.message, success: "" });
    }
  }
  return <><PageIntro eyebrow="Careers" title="Bring your perspective. Build what matters." lead="We’re creating a thoughtful, collaborative practice. Explore current opportunities and share your experience with us." /><section className="section-block container"><SectionHeading eyebrow="Open opportunities" title="Roles currently open" />{state.error ? <StateMessage error={state.error} onRetry={state.retry} /> : state.loading ? <StateMessage loading /> : state.items.length ? <div className="job-list">{state.items.map((job) => <article className="job-card" key={job._id}><div><span>{[job.location, job.employmentType].filter(Boolean).join(" · ") || "Role details to be confirmed"}</span><h3>{job.title}</h3><p>{job.summary || job.description}</p>{job.deadline && <small>Apply by {new Date(job.deadline).toLocaleDateString()}</small>}</div><button className="button button-outline" onClick={() => { setActiveJob(job._id); document.getElementById("application")?.scrollIntoView({ behavior: "smooth" }); }}>Apply <ArrowUpRight size={15} /></button></article>)}</div> : <div className="quiet-panel"><span className="icon-tile"><BriefcaseBusinessIcon /></span><h3>No open roles right now.</h3><p>We don’t have active vacancies at the moment. Please check back later.</p></div>}</section>
    {state.items.length > 0 && <section className="application-section" id="application"><div className="container application-layout"><div><span className="eyebrow">Your next chapter</span><h2>{activeJob ? `Apply for ${state.items.find((item) => item._id === activeJob)?.title || "this role"}` : "Apply for an open role."}</h2><p>Select an active role and share your experience. Your resume is shared only with the authorized hiring team.</p></div><form className="form-card application-form" onSubmit={submit}>
      <label>Position<select required value={activeJob} onChange={(event) => setActiveJob(event.target.value)}><option value="">Select an open role</option>{state.items.map((job) => <option value={job._id} key={job._id}>{job.title}</option>)}</select></label>
      <label>Full name<input name="name" required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Email<input name="email" type="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" maxLength={40} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
      <label>Resume <span className="optional">(PDF, DOC, DOCX · 5 MB max)</span><input name="resume" type="file" accept=".pdf,.doc,.docx" required onChange={(event) => setForm({ ...form, resume: event.target.files?.[0] || null })} /></label>
      <label>Note to the team <span className="optional">(optional)</span><textarea rows="4" maxLength={5000} value={form.coverLetter} onChange={(event) => setForm({ ...form, coverLetter: event.target.value })} /></label>
      <label className="consent-check"><input type="checkbox" required checked={form.consent} onChange={(event) => setForm({ ...form, consent: event.target.checked })} /><span>I agree to the processing of my application as described in the <Link to="/privacy">privacy notice</Link>.</span></label>
      {result.error && <p className="form-message form-error" role="alert">{result.error}</p>}{result.success && <p className="form-message form-success" role="status">{result.success}</p>}
      <button className="button" disabled={result.loading}>{result.loading ? "Submitting…" : "Submit application"} <ArrowUpRight size={15} /></button>
    </form></div></section>}<CTA title="Good people make good work." action="Get in touch" to="/contact" /></>;
}

function BriefcaseBusinessIcon() {
  // Empty careers state ke icon slot ke liye lightweight arrow mark.
  return <span aria-hidden="true">↗</span>;
}

export function ContactPage() {
  // Contact details, inquiry form aur request submit hone ke baad ka process dikhata hai.
  useSeo("Contact InnoVixus", "Discuss a website, mobile app, custom software, AI, design or cybersecurity project with InnoVixus.");
  return <>
    <section className="contact-hero"><SectionParticles variant="violet" />
      <div className="contact-hero-grid" aria-hidden="true" />
      <div className="contact-hero-glow" aria-hidden="true" />
      <div className="container contact-hero-inner">
        <Reveal className="contact-hero-copy">
          <span className="eyebrow">Contact InnoVixus</span>
          <h1>Let’s discuss your project.</h1>
          <p>Share your goals, ask a question or tell us what you want to build. Our team will review your request and get back to you.</p>
        </Reveal>
        {contactPhone && <Reveal className="contact-hero-panel">
          <a className="contact-hero-cta" href={`tel:+${contactPhone}`} aria-label={`Call InnoVixus at ${formatPhone(contactPhone)}`}>
            <span><small>Prefer to talk?</small><strong>Contact Us</strong><em>{formatPhone(contactPhone)}</em></span>
            <ArrowUpRight size={18} />
          </a>
        </Reveal>}
      </div>
    </section>
    <section className="contact-content-section"><SectionParticles variant="cyan" />
      <div className="container contact-layout">
        <aside className="contact-details">
          <Reveal>
            <span className="eyebrow">Talk directly</span>
            <h2>Choose the conversation that suits you.</h2>
            <p>Share a detailed brief, ask a quick question or discuss an existing product. We’ll keep the conversation focused on your goals.</p>
          </Reveal>
          <div className="contact-channel-grid">
            {contactEmail && <a className="contact-channel" href={gmailComposeUrl(contactEmail)} target="_blank" rel="noreferrer">
              <span className="contact-channel-icon"><Mail size={19} /></span>
              <span><small>Email</small><strong>{contactEmail}</strong></span>
              <ArrowUpRight size={16} />
            </a>}
            {contactPhone && <a className="contact-channel" href={`tel:+${contactPhone}`}>
              <span className="contact-channel-icon"><Phone size={19} /></span>
              <span><small>Phone</small><strong>{formatPhone(contactPhone)}</strong></span>
              <ArrowUpRight size={16} />
            </a>}
            {contactPhone && <a className="contact-channel" href={`https://wa.me/${contactPhone}`} target="_blank" rel="noreferrer">
              <span className="contact-channel-icon"><MessageCircle size={19} /></span>
              <span><small>WhatsApp</small><strong>Chat with InnoVixus</strong></span>
              <ArrowUpRight size={16} />
            </a>}
          </div>
          <div className="contact-context-grid">
            <article><Clock3 size={18} /><span><small>Best for</small><strong>New ideas & project questions</strong></span></article>
            <article><MapPin size={18} /><span><small>Working</small><strong>Remote-first collaboration</strong></span></article>
          </div>
          <Link className="contact-quote-link" to="/quote">Need a structured project estimate? <ArrowUpRight size={15} /></Link>
        </aside>
        <Reveal className="contact-form-reveal"><div className="contact-form-shell"><div className="contact-form-heading"><span>Project inquiry</span><small>Tell us what you’re looking to build</small></div><InquiryForm /></div></Reveal>
      </div>
    </section>
    <section className="contact-process-section">
      <div className="container">
        <SectionHeading eyebrow="What happens next" title="A clear path from first message to next step." copy="We keep early conversations simple and useful, so the right information comes before a commitment." />
        <div className="contact-process-grid">
          {[
            ["01", "Share the challenge", "Tell us what you want to improve, build or automate."],
            ["02", "Review the fit", "We assess your goals, scope, timeline and the right expertise."],
            ["03", "Plan the next move", "You receive a practical direction for discovery, design or delivery."]
          ].map(([number, title, copy]) => <Reveal className="contact-process-card" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}
        </div>
      </div>
    </section>
  </>;
}

export function QuotePage() {
  // Quote-specific budget/timeline fields ke saath shared inquiry form reuse karta hai.
  useSeo("Request a quote", "Share a project brief and request a tailored quote.");
  return <><PageIntro eyebrow="Request a quote" title="Give your idea a little shape." lead="A few details help us understand your scope, timing and budget. We’ll follow up to discuss the brief—nothing here is a binding estimate." /><section className="quote-layout container"><div className="quote-aside"><div className="quote-icon"><MoveUpRight size={21} /></div><h2>What happens next?</h2><ul><li><Check size={16} /> We review your goals and constraints.</li><li><Check size={16} /> We follow up if we need more context.</li><li><Check size={16} /> We discuss a practical approach together.</li></ul><p>Only share information you’re comfortable sending through a website form.</p></div><InquiryForm kind="quote" /></section></>;
}

export function FAQPage() {
  // FAQ records load karke native expandable disclosure list mein render karta hai.
  useSeo("FAQs", "Answers to common questions about working with us.");
  const state = usePublic("faqs");
  return <><PageIntro eyebrow="FAQs" title="A few useful starting points." lead="Have a question that isn’t covered? Send us a note and we’ll be glad to help." /><section className="faq-section container"><PageState state={state} noun="FAQs" />{!state.loading && !state.error && <FaqList items={state.items.map((item) => ({ question: item.title, answer: item.summary || item.description }))} />}</section><CTA title="Still have questions?" action="Contact our team" /></>;
}

function FaqList({ items }) {
  // Native details/summary browser accessibility aur keyboard behavior deta hai.
  return <div className="faq-list">{items.map((item, index) => <details className="faq-item" key={`${item.question}-${index}`}><summary>{item.question}<ChevronDown size={18} /></summary><p>{item.answer}</p></details>)}</div>;
}

function TextContent({ text }) {
  // Admin-entered plain text ko blank lines ke basis par safe paragraphs mein todta hai.
  return <div className="text-content">{text.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>;
}

export function LegalPage({ type = "privacy" }) {
  // Privacy, terms aur cookies ke liye shared informational template; production legal copy se replace honi chahiye.
  const titles = { privacy: "Privacy notice", terms: "Terms & conditions", cookies: "Cookie policy" };
  useSeo(titles[type]);
  return <><PageIntro eyebrow="Legal" title={titles[type]} lead="This starter text is informational only and is not legal advice. Replace it with a policy reviewed for your organization and jurisdictions before launch." /><article className="legal-content container"><h2>About this notice</h2><p>This website is a working corporate-site template. The organization operating it should identify itself, provide a verified business contact and explain its data practices here.</p><h2>Information submitted through forms</h2><p>Contact and quote details are used to respond to requests. Job application details and uploaded resumes are accessible only to authorized hiring administrators. Newsletter subscriptions are recorded with consent. Set appropriate retention periods and honor applicable data access and deletion requests.</p><h2>Cookies and analytics</h2><p>The starter application uses a secure, HTTP-only session cookie for signed-in administrators. No third-party analytics or advertising trackers are configured by default. Update this section if you add optional integrations.</p><h2>Contact</h2><p>Provide a verified privacy contact and the process for making a request before publishing this policy.</p></article></>;
}

export function NotFoundPage() {
  // Unknown public URL ke liye 404 page aur homepage par wapas jaane ka link.
  useSeo("Page not found");
  return <section className="not-found container"><span className="eyebrow">404 · Page not found</span><h1>This path doesn’t lead anywhere.</h1><p>The page may have moved or the link may be incorrect.</p><Link className="button" to="/">Back to home <ArrowRight size={16} /></Link></section>;
}
