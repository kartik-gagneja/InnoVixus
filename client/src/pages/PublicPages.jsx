import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Layers3, MoveUpRight, ShieldCheck, Sparkles } from "lucide-react";
import { api, useSeo } from "../api.js";
import { ArticleCards, ProjectCards, ServiceCards, StateMessage } from "../components/Content.jsx";
import { InquiryForm } from "../components/InquiryForm.jsx";
import { PageIntro, Reveal, SectionHeading } from "../components/SiteLayout.jsx";

function usePublic(resource, params = "") {
  const [state, setState] = useState({ items: [], loading: true, error: "" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: "" }));
    api(`/public/${resource}${params}`)
      .then((result) => active && setState({ items: result.items || [], loading: false, error: "" }))
      .catch((error) => active && setState({ items: [], loading: false, error: error.message }));
    return () => { active = false; };
  }, [resource, params, reload]);
  return { ...state, retry: () => setReload((count) => count + 1) };
}

function PageState({ state, noun }) {
  if (state.loading || state.error) return <StateMessage loading={state.loading} error={state.error} onRetry={state.retry} />;
  if (!state.items.length) return <StateMessage empty />;
  return <p className="sr-only" aria-live="polite">{state.items.length} {noun} loaded.</p>;
}

function CTA({ title = "Have a meaningful challenge to solve?", copy = "Tell us what you’re working on. We’ll help you find a practical next step.", action = "Start a conversation", to = "/contact" }) {
  return <section className="cta-panel container"><div className="cta-glow" /><div><span className="eyebrow">Let’s make it real</span><h2>{title}</h2><p>{copy}</p></div><Link className="button button-light" to={to}>{action} <ArrowUpRight size={16} /></Link></section>;
}

export function HomePage() {
  const [home, setHome] = useState({ item: null, error: "" });
  useEffect(() => { api("/public/pages/home").then(({ item }) => setHome({ item, error: "" })).catch((error) => setHome({ item: null, error: error.message })); }, []);
  useSeo(home.item?.metadata?.title || "", home.item?.metadata?.description || home.item?.summary || "Thoughtful technology services for ambitious teams.");
  const services = usePublic("services");
  const projects = usePublic("projects");
  const blogs = usePublic("blogs");
  const testimonials = usePublic("testimonials");
  const technologies = usePublic("technologies");
  const featuredServices = services.items.filter((item) => item.featured).slice(0, 3);
  const featuredProjects = projects.items.filter((item) => item.featured).slice(0, 3);
  const featuredBlogs = blogs.items.slice(0, 3);
  const technologyNames = technologies.items.slice(0, 14).map((item) => item.title);
  return <>
    <section className="hero-section container">
      <div className="hero-copy">
        {home.error && <p className="content-load-error" role="alert">Homepage copy could not be loaded. Showing the built-in introductory copy instead.</p>}
        <div className="hero-kicker"><span className="status-dot" /> Ideas, meet engineering</div>
        <h1>{home.item?.title || <>Technology that moves <span>your ideas</span> forward.</>}</h1>
        <p>{home.item?.summary || "We bring product thinking, design and engineering together to turn ambitious plans into useful digital experiences."}</p>
        <div className="hero-actions"><Link className="button" to="/contact">Talk to our team <ArrowUpRight size={17} /></Link><Link className="button button-quiet" to="/services">Explore what we do <ArrowRight size={16} /></Link></div>
        <div className="hero-note"><span className="hero-note-line" /> A thoughtful partner from first sketch to what’s next</div>
      </div>
      <div className="hero-art" aria-label="Abstract digital network illustration" role="img">
        <div className="art-grid" /><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-orbit orbit-three" />
        <div className="hero-core"><div className="core-inner"><span>i<span className="accent">.</span></span><small>BUILD<br />WHAT’S NEXT</small></div></div>
        <span className="float-chip chip-design"><Sparkles size={14} /> Product design</span><span className="float-chip chip-code"><Layers3 size={14} /> Engineering</span>
        <span className="orbit-node node-a" /><span className="orbit-node node-b" /><span className="orbit-node node-c" />
      </div>
      <a className="scroll-cue" href="#intro"><span>Scroll to explore</span><ArrowDown size={14} /></a>
    </section>
    <section className="intro-section container" id="intro"><Reveal><div className="intro-statement"><span className="eyebrow">Built around your next move</span><h2>Complex ideas deserve <em>clear technology.</em></h2></div><div className="intro-aside"><p>From early product thinking to reliable delivery, we work alongside your team to make technology useful, understandable and ready to grow.</p><Link className="text-link" to="/about">Get to know us <ArrowUpRight size={16} /></Link></div></Reveal></section>
    <section className="section-block container"><SectionHeading eyebrow="What we do" title="The right capability, at the right moment." copy="A connected set of digital services to move your business forward." link="All services" to="/services" /><PageState state={services} noun="services" />{!services.loading && !services.error && <ServiceCards items={featuredServices.length ? featuredServices : services.items.slice(0, 3)} />}</section>
    <section className="technology-band"><div className="container"><div className="tech-band-heading"><span className="eyebrow">Tools with purpose</span><Link className="text-link" to="/technologies">Explore technologies <ArrowUpRight size={16} /></Link></div>{technologyNames.length ? <div className="tech-marquee" aria-label="Published technology capabilities"><div className="tech-strip">{technologyNames.map((name) => <span key={name}>{name}</span>)}</div><div className="tech-strip" aria-hidden="true">{technologyNames.map((name) => <span key={name}>{name}</span>)}</div></div> : <p className="quiet-note">Approved technology capabilities will appear here when published.</p>}</div></section>
    <section className="section-block container"><SectionHeading eyebrow="Selected work" title="Thoughtful work. Tangible progress." copy="Each engagement starts with the challenge—not a template." link="Explore our work" to="/portfolio" /><PageState state={projects} noun="projects" />{!projects.loading && !projects.error && (featuredProjects.length ? <ProjectCards items={featuredProjects} /> : projects.items.length ? <ProjectCards items={projects.items.slice(0, 3)} /> : <p className="quiet-note">Approved project stories will appear here as they are published.</p>)}</section>
    <section className="process-section"><div className="container"><SectionHeading eyebrow="How we work" title="A clear path from idea to impact." copy="Small, collaborative steps make complex work easier to navigate." /><div className="process-grid">{[
      ["01", "Discover", "Understand the people, goals and constraints behind the opportunity."],
      ["02", "Shape", "Align on a plan, experience and technical approach that fits."],
      ["03", "Build", "Deliver in focused increments, with quality and feedback built in."],
      ["04", "Evolve", "Launch thoughtfully and keep improving as needs change."]
    ].map(([number, title, copy]) => <Reveal className="process-step" key={number}><span>{number}</span><div className="process-line" /><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div></section>
    <section className="section-block container"><SectionHeading eyebrow="Fresh thinking" title="Ideas for what comes next." copy="Practical perspectives from our team and the wider technology landscape." link="Visit insights" to="/insights" /><PageState state={blogs} noun="articles" />{!blogs.loading && !blogs.error && (featuredBlogs.length ? <ArticleCards items={featuredBlogs} /> : <p className="quiet-note">Approved insights will appear here when published.</p>)}</section>
    {testimonials.error && <p className="container content-load-error" role="alert">Testimonials could not be loaded. No feedback is shown.</p>}
    {!testimonials.loading && !testimonials.error && testimonials.items.length > 0 && <section className="testimonial-section"><div className="container"><SectionHeading eyebrow="Kind words" title="Trust is built together." copy="Feedback shared with permission by clients and collaborators." /><div className="testimonial-grid">{testimonials.items.slice(0, 3).map((item) => <blockquote className="testimonial-card" key={item._id}><span className="quote-mark">“</span><p>{item.summary}</p><footer><strong>{item.title}</strong><span>{[item.role, item.company].filter(Boolean).join(" · ")}</span></footer></blockquote>)}</div></div></section>}
    <CTA />
  </>;
}

export function AboutPage() {
  const [page, setPage] = useState({ item: null, error: "" });
  useSeo(page.item?.metadata?.title || "About", page.item?.metadata?.description || "Learn about our approach, mission and values.");
  useEffect(() => { api("/public/pages/about").then((result) => setPage({ item: result.item, error: "" })).catch((error) => setPage({ item: null, error: error.message })); }, []);
  const team = usePublic("team");
  const content = page.item;
  return <>
    <PageIntro eyebrow="About us" title="Good technology starts with understanding." lead={content?.summary || "We partner with ambitious teams to make complex ideas clear, useful and ready for what comes next."} />
    {page.error && <p className="container content-load-error" role="alert">Company profile content could not be loaded. Showing the built-in overview instead. {page.error}</p>}
    <section className="about-feature container"><Reveal><div className="about-visual"><div className="about-visual-grid" /><div className="about-visual-mark">i<span>.</span></div><div className="about-orbit" /><span className="about-caption">Curiosity × craft</span></div></Reveal><Reveal><div className="about-copy"><span className="eyebrow">Our point of view</span><h2>{content?.title || "Technology should make progress feel possible."}</h2><p>{content?.description || "We believe the best digital work begins by listening. Clear goals, thoughtful design and dependable engineering help teams solve the right problems—not just ship more software."}</p>{content?.body && <p>{content.body}</p>}<Link className="text-link" to="/contact">Let’s explore an idea <ArrowUpRight size={16} /></Link></div></Reveal></section>
    <section className="mission-vision-section"><div className="container mission-vision-grid"><article><span className="eyebrow">Our mission</span><p>{content?.mission || "Help teams turn worthwhile ideas into clear, accessible and dependable digital experiences."}</p></article><article><span className="eyebrow">Our vision</span><p>{content?.vision || "A future where technology makes meaningful progress easier to achieve."}</p></article></div></section>
    <section className="values-section"><div className="container"><SectionHeading eyebrow="What guides us" title="A few things we believe." /><div className="values-grid">{[
      ["Stay curious", "Ask better questions before reaching for familiar answers."],
      ["Make it clear", "Turn complexity into decisions, interfaces and systems people can understand."],
      ["Build with care", "Treat quality, accessibility and security as part of the work—not a final step."],
      ["Work together", "Make progress through open communication and shared ownership."]
    ].map(([title, copy], i) => <Reveal className="value-card" key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div></section>
    <section className="section-block container"><SectionHeading eyebrow="Our people" title="The people behind the practice." copy="Team profiles are shown only when your organization has added approved details." />{team.error ? <StateMessage error={team.error} onRetry={team.retry} /> : team.loading ? <StateMessage loading /> : team.items.length ? <div className="team-grid">{team.items.map((person) => <article className="team-card" key={person._id}>{person.image && <img src={person.image} alt="" loading="lazy" />}<span>{person.role}</span><h3>{person.title}</h3><p>{person.summary}</p></article>)}</div> : <p className="quiet-note">Team profiles will be published here when approved.</p>}</section>
    <CTA title="Let’s make good work together." />
  </>;
}

export function ServicesPage() {
  useSeo("Services", "Explore digital product, design and technology services.");
  const state = usePublic("services");
  return <><PageIntro eyebrow="Services" title="From big-picture thinking to hands-on delivery." lead="Bring the right people and capabilities together for the work in front of you. Explore a service or talk to us about a combination that fits." /><section className="section-block container"><PageState state={state} noun="services" />{!state.loading && !state.error && <ServiceCards items={state.items} />}</section><section className="process-section"><div className="container"><SectionHeading eyebrow="Our process" title="A little structure. A lot of collaboration." /><ProcessList /></div></section><CTA action="Request a quote" to="/quote" /></>;
}

function ProcessList() {
  return <div className="process-grid">{[
    ["01", "Discovery", "Goals, users and constraints."], ["02", "Planning", "A clear scope and delivery path."],
    ["03", "Design", "Flows and interfaces shaped with care."], ["04", "Development", "Tested, maintainable implementation."],
    ["05", "Quality", "Real-device validation and refinement."], ["06", "Launch", "A considered release and handover."],
    ["07", "Support", "Ongoing care as the product evolves."]
  ].map(([n, title, copy]) => <div className="process-step" key={n}><span>{n}</span><div className="process-line" /><h3>{title}</h3><p>{copy}</p></div>)}</div>;
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const state = usePublic("services");
  const item = state.items.find((entry) => entry.slug === slug);
  useSeo(item?.metadata?.title || item?.title || "Service details", item?.metadata?.description || item?.summary);
  if (state.loading || state.error) return <main className="container detail-state"><StateMessage loading={state.loading} error={state.error} onRetry={state.retry} /></main>;
  if (!item) return <NotFoundPage />;
  return <><PageIntro eyebrow={`Services / ${item.category || "Digital"}`} title={item.title} lead={item.summary || item.description} /><section className="detail-layout container"><article className="detail-main"><span className="eyebrow">The opportunity</span><h2>Good work begins with the right question.</h2><p>{item.description || "Talk with our team about your goals, users and constraints. We’ll shape an approach around the outcome you need."}</p>{item.body && <TextContent text={item.body} />}{item.faqs?.length > 0 && <FaqList items={item.faqs} />}</article><aside className="detail-aside"><span className="eyebrow">How we can help</span><h3>Build a solution around your needs.</h3><p>Scope, deliverables and technologies are shaped together—not assumed in advance.</p><Link className="button" to="/quote">Request a quote <ArrowUpRight size={16} /></Link></aside></section><CTA title={`Let’s talk about ${item.title.toLowerCase()}.`} action="Start a conversation" /></>;
}

export function TechnologiesPage() {
  useSeo("Technologies", "Technology platforms and tools organized by capability.");
  const state = usePublic("technologies");
  const groups = useMemo(() => state.items.reduce((all, item) => { const key = item.category || "Other"; (all[key] ||= []).push(item); return all; }, {}), [state.items]);
  return <>
    <PageIntro eyebrow="Technologies" title="Choose the tools that serve the goal." lead="A thoughtful technology stack is built around your product, your team and the people who use it. These are capabilities to confirm and curate before publication." />
    <section className="section-block container">
      <PageState state={state} noun="technologies" />
      {!state.loading && !state.error && (Object.keys(groups).length
        ? <div className="tech-groups">{Object.entries(groups).map(([group, entries]) => <Reveal className="tech-group" key={group}><h2>{group}</h2><div>{entries.map((item) => <span className="tech-pill" key={item._id}><span className="tech-dot" />{item.title}</span>)}</div></Reveal>)}</div>
        : <p className="quiet-note">Approved technology details will appear here when published.</p>)}
    </section>
    <CTA />
  </>;
}

export function PortfolioPage() {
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
  return <><PageIntro eyebrow="Selected work" title="The story behind the solution matters." lead="Explore published projects to see the questions, ideas and engineering behind each outcome. Only approved case studies appear here." /><section className="section-block container"><div className="filter-bar"><label>Service category<select value={category} onChange={(event) => setFilter("category", event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Industry<select value={industry} onChange={(event) => setFilter("industry", event.target.value)}><option value="">All industries</option>{industries.map((item) => <option key={item}>{item}</option>)}</select></label><label>Technology<select value={technology} onChange={(event) => setFilter("technology", event.target.value)}><option value="">All technologies</option>{technologies.map((item) => <option key={item}>{item}</option>)}</select></label></div><PageState state={state} noun="projects" />{!state.loading && !state.error && (state.items.length ? <ProjectCards items={state.items} /> : <p className="quiet-note">No published projects match these filters. Approved project stories will appear here.</p>)}</section><CTA /></>;
}

export function ProjectDetailPage() {
  const { slug } = useParams();
  const state = usePublic("projects");
  const item = state.items.find((entry) => entry.slug === slug);
  useSeo(item?.metadata?.title || item?.title || "Case study", item?.metadata?.description || item?.summary);
  if (state.loading || state.error) return <main className="container detail-state"><StateMessage loading={state.loading} error={state.error} onRetry={state.retry} /></main>;
  if (!item) return <NotFoundPage />;
  return <><div className="detail-hero container"><Link className="back-link" to="/portfolio"><ArrowLeft size={15} /> All work</Link><span className="eyebrow">{item.category || item.industry || "Case study"}</span><h1>{item.title}</h1><p>{item.summary}</p>{item.technologies?.length > 0 && <div className="tag-row">{item.technologies.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div><section className="detail-layout container"><article className="detail-main">{item.image || item.coverImage ? <img className="detail-cover" src={item.image || item.coverImage} alt="" /> : <div className="detail-cover detail-cover-art"><div className="art-orbit" /><span>{item.title}</span></div>}{(item.media || []).length > 0 && <div className="project-gallery">{item.media.map((src) => <img src={src} alt="" loading="lazy" key={src} />)}</div>}{(item.challenge || item.description) && <><span className="eyebrow">The challenge</span><TextContent text={item.challenge || item.description} /></>}{item.solution && <><span className="eyebrow">The solution</span><TextContent text={item.solution} /></>}{item.process && <><span className="eyebrow">Research & process</span><TextContent text={item.process} /></>}{item.features && <><span className="eyebrow">Features & technology</span><TextContent text={item.features} /></>}{item.outcome && <><span className="eyebrow">Outcome & lessons</span><TextContent text={item.outcome} /></>}{item.body && <TextContent text={item.body} />}</article><aside className="detail-aside"><span className="eyebrow">Project context</span>{item.industry && <p><strong>Industry</strong><br />{item.industry}</p>}{item.category && <p><strong>Service</strong><br />{item.category}</p>}{(item.links || []).map((link) => <a className="text-link" key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} <ArrowUpRight size={15} /></a>)}</aside></section><CTA /></>;
}

export function IndustriesPage() {
  useSeo("Industries", "Industries and delivery process.");
  const state = usePublic("industries");
  return <><PageIntro eyebrow="Industries" title="Technology that respects the context." lead="Every industry brings its own workflows, expectations and responsibilities. Start with the problem and the people closest to it." /><section className="section-block container"><PageState state={state} noun="industries" />{!state.loading && !state.error && <div className="industry-grid">{state.items.map((item, index) => <Reveal className="industry-card" key={item._id}><span>0{index + 1}</span><Globe2 size={20} /><h3>{item.title}</h3><p>{item.summary || item.description}</p></Reveal>)}</div>}</section><section className="process-section"><div className="container"><SectionHeading eyebrow="Delivery approach" title="From discovery to ongoing support." /><ProcessList /></div></section><CTA /></>;
}

export function InsightsPage() {
  const [search, setSearch] = useState("");
  const state = usePublic("blogs");
  useSeo("Insights", "Articles, ideas and updates from InnoVixus.");
  const filtered = state.items.filter((item) => `${item.title} ${item.summary} ${item.category} ${item.tags?.join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageIntro eyebrow="Insights" title="Good questions lead to better work." lead="Ideas, notes and practical perspectives from our team—published when they’re ready to be useful." /><section className="section-block container"><div className="insights-tools"><label className="search-field"><span className="sr-only">Search articles</span><input type="search" placeholder="Search articles…" value={search} onChange={(event) => setSearch(event.target.value)} /><span>⌕</span></label><span>{filtered.length} article{filtered.length === 1 ? "" : "s"}</span></div><PageState state={state} noun="articles" />{!state.loading && !state.error && (filtered.length ? <ArticleCards items={filtered} /> : <p className="quiet-note">No articles match your search.</p>)}</section><CTA /></>;
}

export function ArticleDetailPage() {
  const { slug } = useParams();
  const state = usePublic("blogs");
  const item = state.items.find((entry) => entry.slug === slug);
  useSeo(item?.metadata?.title || item?.title || "Article", item?.metadata?.description || item?.summary);
  if (state.loading || state.error) return <main className="container detail-state"><StateMessage loading={state.loading} error={state.error} onRetry={state.retry} /></main>;
  if (!item) return <NotFoundPage />;
  return <><article className="article-detail container"><Link className="back-link" to="/insights"><ArrowLeft size={15} /> All insights</Link><span className="eyebrow">{item.category || "Insights"}{item.author ? ` · ${item.author}` : ""}</span><h1>{item.title}</h1><p className="article-deck">{item.summary}</p>{item.coverImage && <img className="article-cover" src={item.coverImage} alt="" />}{item.body && <TextContent text={item.body} />}</article><CTA /></>;
}

export function CareersPage() {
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
  return <span aria-hidden="true">↗</span>;
}

export function ContactPage() {
  useSeo("Contact", "Tell us what you’re working on.");
  return <><PageIntro eyebrow="Contact" title="Let’s start with a conversation." lead="Tell us a little about what you need. We’ll get back to you to learn more and explore the right next step." /><section className="contact-layout container"><div className="contact-details"><span className="eyebrow">Get in touch</span><h2>A good first step can be a simple hello.</h2><p>Share your goals, questions or constraints. We’ll use your details only to respond to your request.</p><div className="contact-detail"><span>01</span><div><h3>Email</h3><p>Use the contact form and our team will follow up.</p></div></div><div className="contact-detail"><span>02</span><div><h3>Project briefing</h3><p>For a structured project scope, use our request-a-quote form.</p><Link className="text-link" to="/quote">Request a quote <ArrowUpRight size={15} /></Link></div></div><div className="contact-map"><Globe2 size={22} /><span>Serving teams wherever good ideas happen.</span></div></div><div><InquiryForm /></div></section></>;
}

export function QuotePage() {
  useSeo("Request a quote", "Share a project brief and request a tailored quote.");
  return <><PageIntro eyebrow="Request a quote" title="Give your idea a little shape." lead="A few details help us understand your scope, timing and budget. We’ll follow up to discuss the brief—nothing here is a binding estimate." /><section className="quote-layout container"><div className="quote-aside"><div className="quote-icon"><MoveUpRight size={21} /></div><h2>What happens next?</h2><ul><li><Check size={16} /> We review your goals and constraints.</li><li><Check size={16} /> We follow up if we need more context.</li><li><Check size={16} /> We discuss a practical approach together.</li></ul><p>Only share information you’re comfortable sending through a website form.</p></div><InquiryForm kind="quote" /></section></>;
}

export function FAQPage() {
  useSeo("FAQs", "Answers to common questions about working with us.");
  const state = usePublic("faqs");
  return <><PageIntro eyebrow="FAQs" title="A few useful starting points." lead="Have a question that isn’t covered? Send us a note and we’ll be glad to help." /><section className="faq-section container"><PageState state={state} noun="FAQs" />{!state.loading && !state.error && <FaqList items={state.items.map((item) => ({ question: item.title, answer: item.summary || item.description }))} />}</section><CTA title="Still have questions?" action="Contact our team" /></>;
}

function FaqList({ items }) {
  return <div className="faq-list">{items.map((item, index) => <details className="faq-item" key={`${item.question}-${index}`}><summary>{item.question}<ChevronDown size={18} /></summary><p>{item.answer}</p></details>)}</div>;
}

function TextContent({ text }) {
  return <div className="text-content">{text.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>;
}

export function LegalPage({ type = "privacy" }) {
  const titles = { privacy: "Privacy notice", terms: "Terms & conditions", cookies: "Cookie policy" };
  useSeo(titles[type]);
  return <><PageIntro eyebrow="Legal" title={titles[type]} lead="This starter text is informational only and is not legal advice. Replace it with a policy reviewed for your organization and jurisdictions before launch." /><article className="legal-content container"><h2>About this notice</h2><p>This website is a working corporate-site template. The organization operating it should identify itself, provide a verified business contact and explain its data practices here.</p><h2>Information submitted through forms</h2><p>Contact and quote details are used to respond to requests. Job application details and uploaded resumes are accessible only to authorized hiring administrators. Newsletter subscriptions are recorded with consent. Set appropriate retention periods and honor applicable data access and deletion requests.</p><h2>Cookies and analytics</h2><p>The starter application uses a secure, HTTP-only session cookie for signed-in administrators. No third-party analytics or advertising trackers are configured by default. Update this section if you add optional integrations.</p><h2>Contact</h2><p>Provide a verified privacy contact and the process for making a request before publishing this policy.</p></article></>;
}

export function NotFoundPage() {
  useSeo("Page not found");
  return <section className="not-found container"><span className="eyebrow">404 · Page not found</span><h1>This path doesn’t lead anywhere.</h1><p>The page may have moved or the link may be incorrect.</p><Link className="button" to="/">Back to home <ArrowRight size={16} /></Link></section>;
}
