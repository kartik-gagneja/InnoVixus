import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Code2, Layers3, Palette } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../api.js";
import { Reveal } from "./SiteLayout.jsx";

export function StateMessage({ loading, error, empty, onRetry }) {
  // API data aane tak, fail hone par, ya list khaali hone par reusable feedback.
  if (loading) return <div className="state-message" role="status"><span className="spinner" /> Loading content…</div>;
  if (error) return <div className="state-message state-error" role="alert">{error}{onRetry && <button className="text-link" onClick={onRetry}>Try again</button>}</div>;
  if (empty) return <div className="state-message">Nothing published here yet. Please check back soon.</div>;
  return null;
}

const icons = [Code2, Palette, Layers3, BriefcaseBusiness];
export function ServiceCards({ items = [] }) {
  // Service na ho to friendly fallback; warna har service ko detail URL se link karta hai.
  if (!items.length) return <div className="quiet-panel service-empty">
    <span className="icon-tile"><BriefcaseBusiness size={19} /></span>
    <h3>Service information is being updated.</h3>
    <p>Explore our current capabilities or talk with the team about your project.</p>
    <div><Link className="text-link" to="/technologies">Explore technologies <ArrowUpRight size={15} /></Link><Link className="text-link" to="/contact">Talk to our team <ArrowUpRight size={15} /></Link></div>
  </div>;
  return <div className="card-grid service-grid">{items.map((item, index) => {
    const Icon = icons[index % icons.length];
    return <Reveal className="service-card-wrap" key={item._id}><Link className="service-card" to={`/services/${item.slug}`}>
      <span className="icon-tile"><Icon size={20} /></span><span className="card-index">{String(index + 1).padStart(2, "0")}</span>
      <h3>{item.title}</h3><p>{item.summary || item.description}</p><span className="card-arrow"><ArrowUpRight size={17} /></span>
    </Link></Reveal>;
  })}</div>;
}

export function ProjectCards({ items = [] }) {
  // Project cover na ho to CSS artwork fallback dikhata hai.
  return <div className="card-grid project-grid">{items.map((item, index) => <Reveal key={item._id} className="project-card-wrap">
    <Link className={`project-card project-tone-${index % 4}`} to={`/portfolio/${item.slug}`}>
      <div className="project-visual">{item.image || item.coverImage ? <img src={assetUrl(item.image || item.coverImage)} alt="" loading="lazy" /> : <div className="project-art"><span>{String(index + 1).padStart(2, "0")}</span><div className="art-orbit" /><div className="art-window"><i /><i /><i /></div></div>}<span className="project-open"><ArrowUpRight size={18} /></span></div>
      <div className="project-meta"><span>{item.category || item.industry || "Case study"}</span><span>{item.technologies?.slice(0, 2).join(" · ")}</span></div><h3>{item.title}</h3><p>{item.summary || item.description}</p>
    </Link>
  </Reveal>)}</div>;
}

export function ArticleCards({ items = [] }) {
  // Article summaries ko reusable clickable cards mein dikhata hai.
  return <div className="card-grid article-grid">{items.map((item) => <Reveal key={item._id}><Link className="article-card" to={`/insights/${item.slug}`}>
    <span className="article-category">{item.category || "Insights"} <ArrowUpRight size={15} /></span><h3>{item.title}</h3><p>{item.summary || item.description}</p><span className="article-read">Read article <ArrowRight size={15} /></span>
  </Link></Reveal>)}</div>;
}
