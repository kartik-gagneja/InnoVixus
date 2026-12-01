import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, Boxes, BriefcaseBusiness, ChevronRight, CircleUserRound, Eye, EyeOff, FileText, FolderKanban, LayoutDashboard, LogOut, Menu, MessageSquareText, Plus, Search, Settings, Shield, Trash2, Users, X } from "lucide-react";
import { api } from "../api.js";
import { StateMessage } from "../components/Content.jsx";
import { BrandMark } from "../components/BrandMark.jsx";

const resourceNames = {
  pages: "Pages", services: "Services", projects: "Projects", technologies: "Technologies", industries: "Industries",
  blogs: "Insights", jobs: "Careers", testimonials: "Testimonials", team: "Team", faqs: "FAQs"
};
// Admin roles aur navigation/actions mein unki access boundaries.
const roles = ["admin", "editor", "recruiter", "support"];
// Form fields resource ke hisaab se define hain, taaki ek editor alag-alag content types manage kar sake.
const contentFields = {
  pages: [["title", "Title"], ["slug", "URL slug"], ["summary", "Short intro", "textarea"], ["description", "Page copy", "textarea"], ["mission", "Mission statement", "textarea"], ["vision", "Vision statement", "textarea"], ["body", "Additional content", "textarea"], ["image", "Image URL"]],
  services: [["title", "Service name"], ["slug", "URL slug"], ["category", "Category"], ["summary", "Short summary", "textarea"], ["description", "Description", "textarea"], ["includes", "What is included (one per line)", "lines"], ["outcomes", "Outcome", "textarea"], ["body", "Process & deliverables", "textarea"], ["faqs", "FAQs (question | answer, one per line)", "faqs"], ["image", "Image URL"], ["sortOrder", "Sort order", "number"]],
  projects: [["title", "Project name"], ["slug", "URL slug"], ["category", "Service category"], ["industry", "Industry"], ["summary", "Short summary", "textarea"], ["challenge", "Challenge", "textarea"], ["solution", "Solution", "textarea"], ["process", "Research & process", "textarea"], ["features", "Key features & integrations", "textarea"], ["outcome", "Outcome & lessons", "textarea"], ["description", "Additional challenge details", "textarea"], ["body", "Additional case study content", "textarea"], ["image", "Cover image URL"], ["media", "Gallery media URLs (comma-separated)", "tags"], ["technologies", "Technology tags (comma-separated)", "tags"], ["links", "Approved links (label | URL, one per line)", "links"], ["sortOrder", "Sort order", "number"]],
  technologies: [["title", "Technology"], ["slug", "Slug"], ["category", "Technology category"], ["summary", "Description", "textarea"], ["sortOrder", "Sort order", "number"]],
  industries: [["title", "Industry"], ["slug", "Slug"], ["summary", "Summary", "textarea"], ["description", "Solution example", "textarea"], ["sortOrder", "Sort order", "number"]],
  blogs: [["title", "Article title"], ["slug", "URL slug"], ["category", "Category"], ["author", "Author"], ["summary", "Excerpt", "textarea"], ["body", "Article body", "textarea"], ["coverImage", "Cover image URL"], ["tags", "Tags (comma-separated)", "tags"]],
  jobs: [["title", "Role title"], ["slug", "URL slug"], ["category", "Team / category"], ["location", "Location"], ["employmentType", "Employment type"], ["deadline", "Application deadline", "date"], ["summary", "Short summary", "textarea"], ["description", "Role description", "textarea"]],
  testimonials: [["title", "Client name (approved only)"], ["role", "Role"], ["company", "Company (with permission)"], ["summary", "Feedback", "textarea"], ["image", "Approved portrait URL"]],
  team: [["title", "Name"], ["role", "Role"], ["summary", "Bio"], ["image", "Portrait URL"], ["links", "Professional links (label | URL, one per line)", "links"], ["sortOrder", "Sort order", "number"]],
  faqs: [["title", "Question"], ["slug", "Slug"], ["summary", "Answer", "textarea"], ["category", "Topic"], ["sortOrder", "Sort order", "number"]]
};
const contentStatusOptions = ["draft", "published", "archived", "open", "closed"];
// Stored values ko edit form ke readable input format mein convert karta hai.
const fieldValue = (item, key, kind) => {
  if (kind === "tags") return (item?.[key] || []).join(", ");
  if (kind === "lines") return (item?.[key] || []).join("\n");
  if (kind === "links") return (item?.[key] || []).map((link) => `${link.label} | ${link.url}`).join("\n");
  if (kind === "faqs") return (item?.faqs || []).map((faq) => `${faq.question} | ${faq.answer}`).join("\n");
  if (key === "metaTitle") return item?.metadata?.title || "";
  if (key === "metaDescription") return item?.metadata?.description || "";
  if (kind === "checkbox") return Boolean(item?.[key]);
  if (kind === "date" && item?.[key]) return new Date(item[key]).toISOString().slice(0, 10);
  return item?.[key] ?? "";
};

// Comma/newline wale admin inputs ko API ke expected arrays/objects mein badalta hai.
function parseField(value, kind) {
  if (kind === "tags") return String(value).split(",").map((entry) => entry.trim()).filter(Boolean);
  if (kind === "lines") return String(value).split("\n").map((entry) => entry.trim()).filter(Boolean);
  if (kind === "links") return String(value).split("\n").map((line) => {
    const [label, ...urlParts] = line.split("|");
    const url = urlParts.join("|").trim();
    return label?.trim() && url ? { label: label.trim(), url } : null;
  }).filter(Boolean);
  if (kind === "faqs") return String(value).split("\n").map((line) => {
    const [question, ...answerParts] = line.split("|");
    const answer = answerParts.join("|").trim();
    return question?.trim() && answer ? { question: question.trim(), answer } : null;
  }).filter(Boolean);
  return value;
}

function PasswordField({ label, name, value, onChange, autoComplete, required = true, minLength, children }) {
  const [visible, setVisible] = useState(false);
  return <label>{label}{children}<span className="password-field"><input name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} required={required} minLength={minLength} maxLength={200} value={value} onChange={onChange} /><button className="password-toggle" type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>;
}

export function AdminLoginPage() {
  // Login se pehle existing session check karta hai; warna credentials backend ko bhejta hai.
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [state, setState] = useState({ loading: false, error: "" });
  useEffect(() => {
    let active = true;
    api("/auth/me").then(() => navigate("/admin", { replace: true })).catch((error) => {
      if (active && error.status !== 401) setState({ loading: false, error: error.message });
    });
    return () => { active = false; };
  }, [navigate]);
  async function submit(event) {
    event.preventDefault();
    setState({ loading: true, error: "" });
    try {
      await api("/auth/login", { method: "POST", body: JSON.stringify(form) });
      navigate("/admin", { replace: true });
    } catch (error) {
      setState({ loading: false, error: error.message });
    }
  }
  return <main className="admin-login-page">
    <Link className="brand login-brand" to="/"><BrandMark /><span className="brand-name">inno<span>vixus</span></span></Link>
    <form className="admin-login-card" onSubmit={submit}>
      <span className="eyebrow">Admin workspace</span><h1>Welcome back.</h1><p>Sign in to manage your website content.</p>
      <label>Email address<input type="email" autoComplete="username" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
      <PasswordField label="Password" name="password" autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      {state.error && <p className="form-message form-error" role="alert">{state.error}</p>}
      <button className="button admin-login-button" disabled={state.loading}>{state.loading ? "Signing in…" : "Sign in"} <ArrowUpRight size={16} /></button>
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Return to website</Link>
    </form>
    <p className="login-security"><Shield size={14} /> Secure, invite-only access</p>
  </main>;
}

function ProtectedAdmin() {
  // Har protected admin route ke liye current session verify karta hai.
  const [state, setState] = useState({ loading: true, admin: null, error: "" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    api("/auth/me").then(({ admin }) => active && setState({ loading: false, admin, error: "" }))
      .catch((error) => active && setState({ loading: false, admin: null, error: error.status === 401 ? "" : error.message }));
    return () => { active = false; };
  }, [reload]);
  if (state.loading) return <main className="admin-loading"><StateMessage loading /></main>;
  if (!state.admin) return state.error ? <main className="admin-loading"><StateMessage error={state.error} onRetry={() => setReload((n) => n + 1)} /></main> : <Navigate to="/admin/login" replace />;
  return <AdminLayout admin={state.admin} onAuthChanged={() => setReload((n) => n + 1)} />;
}

function AdminLayout({ admin, onAuthChanged }) {
  // Signed-in admin ka sidebar/topbar banata hai; role ke mutabik links dikhata hai.
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  async function logout() {
    // Logout backend session invalidate karta hai, phir login screen par bhejta hai.
    setLoggingOut(true);
    setLogoutError("");
    try {
      await api("/auth/logout", { method: "POST" });
      navigate("/admin/login", { replace: true });
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setLoggingOut(false);
    }
  }
  // Sidebar links roles se gate hote hain; data access ki final permission backend bhi check karta hai.
  const contentAccess = ["admin", "editor"].includes(admin.role);
  const leadAccess = ["admin", "support"].includes(admin.role);
  const careerAccess = ["admin", "recruiter"].includes(admin.role);
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-sidebar-head"><Link className="brand" to="/admin"><BrandMark /><span className="brand-name">inno<span>vixus</span></span></Link><button className="admin-mobile-menu" type="button" aria-label={mobileNavOpen ? "Close admin navigation" : "Open admin navigation"} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}>{mobileNavOpen ? <X size={20} /> : <Menu size={20} />}</button></div>
      <span className="admin-side-label">Workspace</span>
      <nav className={`admin-side-nav ${mobileNavOpen ? "admin-nav-open" : ""}`} aria-label="Admin navigation" onClick={(event) => { if (event.target.closest("a")) setMobileNavOpen(false); }}>
        <NavLink end to="/admin"><LayoutDashboard size={17} /> Overview</NavLink>
        {contentAccess && <><span className="admin-side-label">Website content</span>{Object.entries(resourceNames).map(([resource, label]) => <NavLink key={resource} to={`/admin/content/${resource}`}><FolderKanban size={16} /> {label}</NavLink>)}</>}
        {leadAccess && <><span className="admin-side-label">Client work</span><NavLink to="/admin/inquiries"><MessageSquareText size={16} /> Inquiries & quotes</NavLink><NavLink to="/admin/subscribers"><Users size={16} /> Subscribers</NavLink></>}
        {careerAccess && <><span className="admin-side-label">Hiring</span><NavLink to="/admin/applications"><BriefcaseBusiness size={16} /> Applications</NavLink></>}
        <span className="admin-side-label">Account</span><NavLink to="/admin/profile"><Settings size={16} /> Profile & access</NavLink>
        {admin.role === "admin" && <NavLink to="/admin/admins"><Shield size={16} /> Admin accounts</NavLink>}
      </nav>
      <div className="admin-sidebar-bottom"><div className="admin-user-mini"><span className="avatar">{admin.name.slice(0, 1).toUpperCase()}</span><div><strong>{admin.name}</strong><small>{admin.role}</small></div></div><button className="admin-logout" type="button" onClick={logout} disabled={loggingOut}><LogOut size={16} /> {loggingOut ? "Signing out…" : "Sign out"}</button>{logoutError && <p className="admin-logout-error" role="alert">{logoutError}</p>}</div>
    </aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">InnoVixus / Admin</span><span className="admin-topbar-user"><CircleUserRound size={17} /> {admin.name} <span className="role-pill">{admin.role}</span></span></div><Link className="text-link" to="/" target="_blank">View website <ArrowUpRight size={15} /></Link></header><div className="admin-page"><Outlet context={{ admin, onAuthChanged }} /></div></main>
  </div>;
}

export function AdminRoute() {
  // Route tree ke liye authentication wrapper.
  return <ProtectedAdmin />;
}

export function AdminDashboard() {
  // Role ke hisaab se dashboard stats aur relevant shortcuts fetch/render karta hai.
  const { admin } = useOutletContext();
  const [state, setState] = useState({ stats: null, error: "", loading: true });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    api("/admin/dashboard").then((result) => active && setState({ stats: result.stats, error: "", loading: false }))
      .catch((error) => active && setState({ stats: null, error: error.message, loading: false }));
    return () => { active = false; };
  }, [reload]);
  const stats = state.stats || {};
  // Dashboard par wahi counters dikhte hain jinke workflow ka access is role ko hai.
  const canEditContent = ["admin", "editor"].includes(admin.role);
  const canManageLeads = ["admin", "support"].includes(admin.role);
  const canManageHiring = ["admin", "recruiter"].includes(admin.role);
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow">Overview</span><h1>Your website, at a glance.</h1><p>Review key activity and continue managing your content.</p></div><Link className="button button-small" to="/admin/content/pages"><Boxes size={16} /> Manage pages</Link></div>
    {state.error && <StateMessage error={state.error} onRetry={() => setReload((n) => n + 1)} />}
    {!state.error && state.loading ? <StateMessage loading /> : !state.error && <div className="stats-grid">{[
      ...(canManageLeads ? [["New inquiries", stats.newInquiries, MessageSquareText, "/admin/inquiries"]] : []),
      ...(canManageHiring ? [["New applications", stats.newApplications, BriefcaseBusiness, "/admin/applications"]] : []),
      ...(canEditContent ? [
        ["Published projects", stats.publishedProjects, FolderKanban, "/admin/content/projects"],
        ["Published services", stats.publishedServices, Boxes, "/admin/content/services"],
        ["Published insights", stats.publishedArticles, FileText, "/admin/content/blogs"],
        ["Open roles", stats.openRoles, BriefcaseBusiness, "/admin/content/jobs"]
      ] : [])
    ].map(([label, count, Icon, to]) => <Link className="stat-card" to={to} key={label}><span className="stat-icon"><Icon size={18} /></span><span>{label}</span><strong>{count ?? "—"}</strong><ChevronRight size={16} /></Link>)}</div>}
    {canEditContent && <div className="admin-welcome-panel"><div><span className="eyebrow">Content governance</span><h2>Publish only what you can stand behind.</h2><p>Keep service descriptions accurate, confirm permissions for project details and use verified testimonials and statistics only.</p></div><Link className="text-link" to="/admin/content/services">Review services <ArrowUpRight size={15} /></Link></div>}
  </>;
}

export function ContentManager() {
  // Resource-based CMS: list/search/filter, edit/create modal, upload aur delete sab yahin handle hote hain.
  const { resource } = useParams();
  const label = resourceNames[resource];
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [state, setState] = useState({ loading: true, error: "" });
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [reload, setReload] = useState(0);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fields = useMemo(() => [...(contentFields[resource] || contentFields.pages), ["metaTitle", "SEO title"], ["metaDescription", "SEO description", "textarea"]], [resource]);
  const load = useCallback(async () => {
    // Search/status/page ko query params bana kar current resource ki list reload karta hai.
    setState({ loading: true, error: "" });
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("search", query.trim());
      if (statusFilter) params.set("status", statusFilter);
      params.set("page", String(page));
      const result = await api(`/admin/content/${resource}?${params}`);
      setItems(result.items);
      setPageCount(result.pages || 1);
      setState({ loading: false, error: "" });
    } catch (error) {
      setState({ loading: false, error: error.message });
    }
  }, [resource, query, statusFilter, page]);
  useEffect(() => { load(); }, [load, reload]);
  if (!label) return <Navigate to="/admin" replace />;
  async function deleteItem(item) {
    // Irreversible delete se pehle confirmation leta hai, phir list refresh karta hai.
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try {
      await api(`/admin/content/${resource}/${item._id}`, { method: "DELETE" });
      setNotice("Content deleted.");
      setReload((n) => n + 1);
    } catch (error) {
      setState({ loading: false, error: error.message });
    }
  }
  async function uploadImage(event, key) {
    // Image ko multipart upload karke returned URL ko editor ke matching field mein set karta hai.
    const fileInput = event.currentTarget;
    const targetForm = fileInput.form;
    const file = fileInput.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setNotice("");
    setState({ loading: false, error: "" });
    const body = new FormData();
    body.append("file", file);
    try {
      const result = await api("/admin/uploads", { method: "POST", body });
      targetForm.elements.namedItem(key).value = result.url;
      setNotice("Image uploaded. Save the item to publish its URL.");
    } catch (error) {
      setState({ loading: false, error: error.message });
    } finally {
      setUploadingImage(false);
      fileInput.value = "";
    }
  }
  async function saveItem(event) {
    // Form fields ko typed API payload mein convert karke create (POST) ya update (PATCH) karta hai.
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = {};
    for (const [key, title, kind] of fields) {
      if (key === "metaTitle" || key === "metaDescription" || key === "sortOrder") continue;
      const field = event.currentTarget.elements.namedItem(key);
      const value = kind === "checkbox" ? field.checked : formData.get(key)?.toString() || "";
      if (value !== "" || kind === "checkbox" || editing?._id) {
        payload[key] = kind === "date" && !value ? null : parseField(value, kind);
      }
    }
    const metaTitle = formData.get("metaTitle")?.toString() || "";
    const metaDescription = formData.get("metaDescription")?.toString() || "";
    if (metaTitle || metaDescription || editing?._id) payload.metadata = { title: metaTitle, description: metaDescription };
    for (const key of ["status", "featured"]) {
      const field = event.currentTarget.elements.namedItem(key);
      if (field) payload[key] = key === "featured" ? field.checked : field.value;
    }
    const sort = event.currentTarget.elements.namedItem("sortOrder");
    if (sort) payload.sortOrder = sort.value === "" ? 0 : Number(sort.value);
    try {
      const path = editing?._id ? `/admin/content/${resource}/${editing._id}` : `/admin/content/${resource}`;
      const { item } = await api(path, { method: editing?._id ? "PATCH" : "POST", body: JSON.stringify(payload) });
      setEditing(null);
      const savedMessage = editing?._id ? "Changes saved." : "Content created.";
      setNotice(item.status === "draft"
        ? `${savedMessage} This item is a draft and will not appear publicly until published.`
        : `${savedMessage} Status: ${item.status}.`);
      setReload((n) => n + 1);
    } catch (error) {
      setState({ loading: false, error: error.message });
    }
  }
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow">Website content</span><h1>{label}</h1><p>Create, update and publish the content shown on your website.</p></div><button className="button button-small" onClick={() => { setNotice(""); setEditing({}); }}><Plus size={16} /> New {label.replace(/s$/, "")}</button></div>
    <div className="manager-toolbar"><label className="search-field"><Search size={16} /><span className="sr-only">Search {label}</span><input type="search" placeholder={`Search ${label.toLowerCase()}…`} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></label><label className="filter-select"><span className="sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}><option value="">All statuses</option>{contentStatusOptions.map((status) => <option key={status}>{status}</option>)}</select></label></div>
    {!editing && notice && <p className="admin-notice" role="status">{notice}</p>}
    {state.error ? <StateMessage error={state.error} onRetry={() => setReload((n) => n + 1)} /> : state.loading ? <StateMessage loading /> : items.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><strong>{item.title}</strong><small>/{resource === "blogs" ? "insights" : resource}/{item.slug}</small></td><td>{item.category || item.industry || item.role || "—"}</td><td><span className={`status-pill status-${item.status}`}>{item.status}</span></td><td>{new Date(item.updatedAt).toLocaleDateString()}</td><td className="table-actions"><button title={`Edit ${item.title}`} onClick={() => { setNotice(""); setEditing(item); }}>Edit</button><button className="danger-link" title={`Delete ${item.title}`} onClick={() => deleteItem(item)}><Trash2 size={15} /><span className="sr-only">Delete</span></button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><FolderKanban size={25} /><h2>No {label.toLowerCase()} yet</h2><p>Create content, save it as a draft and publish when it’s approved.</p><button className="button button-small" onClick={() => { setNotice(""); setEditing({}); }}><Plus size={15} /> Create first item</button></div>}
    {items.length > 0 && pageCount > 1 && <div className="pagination"><button disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button></div>}
    {editing !== null && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setNotice(""); setEditing(null); } }}><section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-heading"><header><div><span className="eyebrow">{editing._id ? "Edit item" : "New item"}</span><h2 id="editor-heading">{editing._id ? `Edit ${label.slice(0, -1)}` : `Create ${label.slice(0, -1)}`}</h2></div><button className="icon-button" aria-label="Close editor" onClick={() => { setNotice(""); setEditing(null); }}><X size={20} /></button></header>
      <form className="editor-form" onSubmit={saveItem}>{state.error && <p className="form-message form-error" role="alert">{state.error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}<div className="editor-fields">{fields.map(([key, title, kind]) => <label key={key} className={kind === "textarea" || kind === "lines" || kind === "links" || kind === "faqs" ? "field-wide" : ""}>{title}{kind === "textarea" || kind === "lines" || kind === "links" || kind === "faqs" ? <textarea name={key} rows={kind === "links" || kind === "faqs" ? 3 : 4} maxLength={key === "body" ? 50000 : key === "metaDescription" ? 320 : 8000} defaultValue={fieldValue(editing, key, kind)} /> : kind === "checkbox" ? <input type="checkbox" name={key} defaultChecked={fieldValue(editing, key, kind)} /> : <><input name={key} type={kind === "number" ? "number" : kind === "date" ? "date" : "text"} maxLength={key === "slug" ? 200 : 1000} defaultValue={fieldValue(editing, key, kind)} />{(key === "image" || key === "coverImage") && <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label={`Upload ${title.toLowerCase()}`} disabled={uploadingImage} onChange={(event) => uploadImage(event, key)} />}</>}</label>)}
      <label>Status<select name="status" defaultValue={editing.status || "draft"}>{contentStatusOptions.map((status) => <option key={status}>{status}</option>)}</select></label>
      {resource !== "jobs" && <label>Featured<input type="checkbox" name="featured" defaultChecked={Boolean(editing.featured)} /></label>}
      </div><p className="form-note">New items default to Draft and stay private. Set Status to Published to show this content on the public website. Uploaded images are limited to JPG, PNG, WEBP or AVIF (8 MB max).</p><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => { setNotice(""); setEditing(null); }}>Cancel</button><button className="button" disabled={uploadingImage}>Save changes</button></div></form>
    </section></div>}
  </>;
}

const recordConfig = {
  inquiries: {
    title: "Inquiries & quotes", subtitle: "Review and follow up on incoming contact and project requests.",
    statuses: ["new", "contacted", "qualified", "closed", "spam"], fields: ["name", "email", "phone", "service", "kind", "message", "budget", "timeline", "adminNotes"]
  },
  applications: {
    title: "Applications", subtitle: "Review candidate submissions and update their hiring status.",
    statuses: ["new", "reviewing", "shortlisted", "rejected", "hired"], fields: ["name", "email", "jobTitle", "phone", "coverLetter", "adminNotes"]
  }
};

export function RecordsManager({ resource }) {
  // Inquiries aur job applications ka common inbox: search, status, internal notes aur delete.
  const config = recordConfig[resource];
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [selected, setSelected] = useState(null);
  const [state, setState] = useState({ loading: true, error: "", message: "" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setState({ loading: true, error: "", message: "" });
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    params.set("page", String(page));
    api(`/admin/${resource}?${params}`).then(({ items: records, pages }) => {
      if (active) {
        setItems(records);
        setPageCount(pages || 1);
      }
    })
      .then(() => active && setState({ loading: false, error: "", message: "" }))
      .catch((error) => active && setState({ loading: false, error: error.message, message: "" }));
    return () => { active = false; };
  }, [resource, search, status, page, reload]);
  async function updateRecord(id, patch) {
    // Status ya notes save karke current record ko server se sync karta hai.
    try {
      await api(`/admin/${resource}/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      setState({ loading: false, error: "", message: "Record updated." });
      setReload((n) => n + 1);
      setSelected((current) => current?._id === id ? { ...current, ...patch } : current);
    } catch (error) {
      setState({ loading: false, error: error.message, message: "" });
    }
  }
  async function deleteRecord(item) {
    // Submission delete karne se pehle confirmation zaroori hai.
    if (!window.confirm(`Delete this ${resource === "inquiries" ? "inquiry" : "application"} from ${item.name}? This cannot be undone.`)) return;
    try {
      await api(`/admin/${resource}/${item._id}`, { method: "DELETE" });
      setSelected(null);
      setState({ loading: false, error: "", message: "Record deleted." });
      setReload((n) => n + 1);
    } catch (error) {
      setState({ loading: false, error: error.message, message: "" });
    }
  }
  async function downloadResume(id) {
    // Authenticated request se private resume download karke browser download trigger karta hai.
    try {
      const response = await fetch(`/api/admin/applications/${id}/resume`, { credentials: "include" });
      if (!response.ok) throw new Error((await response.json()).message || "Resume download failed.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "candidate-resume";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setState({ loading: false, error: error.message, message: "" });
    }
  }
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow">Client & hiring workflows</span><h1>{config.title}</h1><p>{config.subtitle}</p></div></div>
    <div className="manager-toolbar"><label className="search-field"><Search size={16} /><span className="sr-only">Search records</span><input type="search" placeholder="Search name, email or service…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label><label className="filter-select"><span className="sr-only">Filter status</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{config.statuses.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    {state.message && <p className="admin-notice" role="status">{state.message}</p>}
    {state.error ? <StateMessage error={state.error} onRetry={() => setReload((n) => n + 1)} /> : state.loading ? <StateMessage loading /> : items.length ? <div className="record-list">{items.map((item) => <article className={`record-card ${selected?._id === item._id ? "record-selected" : ""}`} key={item._id}><button className="record-summary" onClick={() => setSelected(selected?._id === item._id ? null : item)}><span className="record-avatar">{item.name.slice(0, 1).toUpperCase()}</span><span className="record-title"><strong>{item.name}</strong><small>{item.email} · {resource === "inquiries" ? item.service || item.kind : item.jobTitle}</small></span><span className={`status-pill status-${item.status}`}>{item.status}</span><time>{new Date(item.createdAt).toLocaleDateString()}</time><ChevronRight size={16} /></button>
      {selected?._id === item._id && <div className="record-detail"><div className="record-message"><span className="eyebrow">{resource === "inquiries" ? (item.kind === "quote" ? "Quote request" : "Contact message") : "Candidate note"}</span><p>{item.message || item.coverLetter || "No additional message."}</p>{resource === "inquiries" && <div className="record-facts">{item.email && <span><strong>Email:</strong> {item.email}</span>}{item.phone && <span><strong>Phone:</strong> {item.phone}</span>}{item.service && <span><strong>Service:</strong> {item.service}</span>}{item.budget && <span><strong>Budget:</strong> {item.budget}</span>}{item.timeline && <span><strong>Timeline:</strong> {item.timeline}</span>}</div>}{resource === "applications" && <button className="text-link" onClick={() => downloadResume(item._id)}><ArrowDownToLine size={15} /> Download resume</button>}</div>
        <label className="record-status">Update status<select value={item.status} onChange={(event) => updateRecord(item._id, { status: event.target.value, adminNotes: item.adminNotes || "" })}>{config.statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="record-notes">Internal notes<textarea rows="3" maxLength={5000} defaultValue={item.adminNotes || ""} key={`${item._id}-${item.adminNotes || ""}`} placeholder="Private follow-up notes…" /></label><button className="button button-small" onClick={(event) => updateRecord(item._id, { status: item.status, adminNotes: event.currentTarget.closest(".record-detail").querySelector("textarea").value })}>Save notes</button>
        <button className="danger-button" onClick={() => deleteRecord(item)}><Trash2 size={15} /> Delete record</button></div>}
    </article>)}</div> : <div className="admin-empty"><MessageSquareText size={25} /><h2>No {resource} yet</h2><p>New submissions will appear here when visitors use the public forms.</p></div>}
    {items.length > 0 && pageCount > 1 && <div className="pagination"><button disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button></div>}
  </>;
}

export function SubscribersManager() {
  // Newsletter subscribers ki searchable/paginated list aur removal action.
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [state, setState] = useState({ loading: true, error: "" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    setState({ loading: true, error: "" });
    params.set("page", String(page));
    api(`/admin/subscribers?${params}`).then(({ items: records, pages }) => {
      if (active) {
        setItems(records);
        setPageCount(pages || 1);
        setState({ loading: false, error: "" });
      }
    }).catch((error) => active && setState({ loading: false, error: error.message }));
    return () => { active = false; };
  }, [reload, search, page]);
  async function remove(item) {
    if (!window.confirm(`Remove ${item.email} from the subscriber list?`)) return;
    try { await api(`/admin/subscribers/${item._id}`, { method: "DELETE" }); setReload((n) => n + 1); }
    catch (error) { setState({ loading: false, error: error.message }); }
  }
  return <><div className="admin-page-heading"><div><span className="eyebrow">Audience</span><h1>Newsletter subscribers</h1><p>Manage opt-in email subscriptions.</p></div></div><div className="manager-toolbar"><label className="search-field"><Search size={16} /><span className="sr-only">Search subscribers</span><input type="search" placeholder="Search email addresses…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label></div>{state.error ? <StateMessage error={state.error} onRetry={() => setReload((n) => n + 1)} /> : state.loading ? <StateMessage loading /> : items.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Email</th><th>Subscribed</th><th>Consent</th><th /></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td>{item.email}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td>{item.consent ? "Given" : "Not given"}</td><td><button className="danger-link" onClick={() => remove(item)}><Trash2 size={15} /><span className="sr-only">Remove subscriber</span></button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><Users size={25} /><h2>{search ? "No matching subscribers" : "No subscribers yet"}</h2><p>{search ? "Try another email address." : "People who opt in through the website will be listed here."}</p></div>}{items.length > 0 && pageCount > 1 && <div className="pagination"><button disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</button></div>}</>;
}

export function ProfilePage() {
  // Current admin ka profile/password update; admin role ko team accounts banane ka extra form milta hai.
  const { admin, onAuthChanged } = useOutletContext();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: admin.name });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [account, setAccount] = useState({ name: "", email: "", password: "", role: "editor" });
  const [state, setState] = useState({ error: "", message: "" });
  async function saveProfile(event) {
    // Profile update ke baad parent session data ko dobara fetch karwata hai.
    event.preventDefault();
    try { const result = await api("/admin/profile", { method: "PATCH", body: JSON.stringify(profile) }); setState({ error: "", message: `Profile updated for ${result.admin.name}.` }); onAuthChanged(); }
    catch (error) { setState({ error: error.message, message: "" }); }
  }
  async function updatePassword(event) {
    // Password badalne par current session end ho sakta hai, isliye login par redirect hota hai.
    event.preventDefault();
    try { const result = await api("/auth/password", { method: "PATCH", body: JSON.stringify(password) }); setState({ error: "", message: result.message }); setPassword({ currentPassword: "", newPassword: "" }); navigate("/admin/login", { replace: true }); }
    catch (error) { setState({ error: error.message, message: "" }); }
  }
  async function createAccount(event) {
    // Admin-only invite workflow: naye user ka initial role aur temporary password bhejta hai.
    event.preventDefault();
    try { const result = await api("/admin/admins", { method: "POST", body: JSON.stringify(account) }); setState({ error: "", message: `Created ${result.admin.role} account for ${result.admin.email}.` }); setAccount({ name: "", email: "", password: "", role: "editor" }); event.target.reset(); }
    catch (error) { setState({ error: error.message, message: "" }); }
  }
  return <><div className="admin-page-heading"><div><span className="eyebrow">Account</span><h1>Profile & access</h1><p>Update your details, change your password or provision a role-based account.</p></div></div>{state.error && <p className="form-message form-error" role="alert">{state.error}</p>}{state.message && <p className="admin-notice" role="status">{state.message}</p>}
    <div className="profile-grid"><form className="form-card profile-form" onSubmit={saveProfile}><h2>Your profile</h2><label>Name<input required maxLength={120} value={profile.name} onChange={(event) => setProfile({ name: event.target.value })} /></label><label>Email<input value={admin.email} disabled /></label><p className="form-note">Current access role: <strong>{admin.role}</strong></p><button className="button button-small">Save profile</button></form>
      <form className="form-card profile-form" onSubmit={updatePassword}><h2>Change password</h2><PasswordField label="Current password" name="currentPassword" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} /><PasswordField label="New password" name="newPassword" autoComplete="new-password" minLength={12} value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })}><span className="optional">(12 characters minimum)</span></PasswordField><button className="button button-small">Update password</button></form>
      {admin.role === "admin" && <form className="form-card profile-form create-admin-form" onSubmit={createAccount}><span className="eyebrow">Administrator only</span><h2>Invite a team member</h2><label>Name<input required maxLength={120} value={account.name} onChange={(event) => setAccount({ ...account, name: event.target.value })} /></label><label>Email<input type="email" required maxLength={254} value={account.email} onChange={(event) => setAccount({ ...account, email: event.target.value })} /></label><PasswordField label="Temporary password" name="password" autoComplete="new-password" minLength={12} value={account.password} onChange={(event) => setAccount({ ...account, password: event.target.value })}><span className="optional">(12 characters minimum)</span></PasswordField><label>Role<select value={account.role} onChange={(event) => setAccount({ ...account, role: event.target.value })}>{roles.map((role) => <option key={role}>{role}</option>)}</select></label><p className="form-note">Share the temporary password securely and ask the recipient to change it after signing in.</p><button className="button button-small">Create account</button></form>}
    </div></>;
}

export function AdminsManager() {
  // Admin accounts ke roles/active access ko update aur account access remove karta hai.
  const [items, setItems] = useState([]);
  const [state, setState] = useState({ loading: true, error: "", message: "" });
  const [reload, setReload] = useState(0);
  const { admin } = useOutletContext();
  useEffect(() => {
    let active = true;
    api("/admin/admins").then(({ items: records }) => active && setItems(records))
      .then(() => active && setState({ loading: false, error: "", message: "" }))
      .catch((error) => active && setState({ loading: false, error: error.message, message: "" }));
    return () => { active = false; };
  }, [reload]);
  async function update(item, patch) {
    // Server response ke baad local row ko turant update karta hai.
    try {
      const { admin: updated } = await api(`/admin/admins/${item._id}`, { method: "PATCH", body: JSON.stringify(patch) });
      setItems((current) => current.map((entry) => entry._id === updated._id ? { ...entry, ...updated } : entry));
      setState({ loading: false, error: "", message: `Access updated for ${updated.email}.` });
    } catch (error) {
      setState({ loading: false, error: error.message, message: "" });
    }
  }
  async function remove(item) {
    // Access removal se pehle confirmation dikhata hai.
    if (!window.confirm(`Remove admin access for ${item.email}?`)) return;
    try {
      await api(`/admin/admins/${item._id}`, { method: "DELETE" });
      setState({ loading: false, error: "", message: `Removed ${item.email}.` });
      setReload((count) => count + 1);
    } catch (error) {
      setState({ loading: false, error: error.message, message: "" });
    }
  }
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow">Administrator only</span><h1>Admin accounts</h1><p>Review team access and assign the least-privileged role needed.</p></div></div>
    {state.message && <p className="admin-notice" role="status">{state.message}</p>}
    {state.error ? <StateMessage error={state.error} onRetry={() => setReload((count) => count + 1)} /> : state.loading ? <StateMessage loading /> : items.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Administrator</th><th>Role</th><th>Access</th><th>Created</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><strong>{item.name}</strong><small>{item.email}</small></td><td><label className="sr-only" htmlFor={`role-${item._id}`}>Role for {item.email}</label><select id={`role-${item._id}`} value={item.role} disabled={item._id === admin.id} onChange={(event) => update(item, { role: event.target.value })}>{roles.map((role) => <option key={role}>{role}</option>)}</select></td><td><label className="access-toggle"><input type="checkbox" checked={item.active} disabled={item._id === admin.id} onChange={(event) => update(item, { active: event.target.checked })} />{item.active ? "Active" : "Disabled"}</label></td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td><button className="danger-link" title={`Remove ${item.email}`} disabled={item._id === admin.id} onClick={() => remove(item)}><Trash2 size={15} /><span className="sr-only">Remove account</span></button></td></tr>)}</tbody></table></div> : <div className="admin-empty"><Users size={25} /><h2>No admin accounts</h2></div>}
  </>;
}

export function AdminNotFound() {
  // Admin URL galat ho to dashboard par lautne ka option deta hai.
  return <div className="admin-empty"><h2>Admin page not found</h2><Link className="text-link" to="/admin">Return to dashboard <ArrowUpRight size={15} /></Link></div>;
}
