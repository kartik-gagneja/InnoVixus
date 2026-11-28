const API_BASE = import.meta.env.VITE_API_BASE || "";

export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API_BASE}/api${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...options.headers
    }
  });
  const payload = response.headers.get("content-type")?.includes("application/json")
    ? await response.json()
    : null;
  if (!response.ok) {
    const fieldMessages = Object.values(payload?.errors || {}).flat().filter(Boolean);
    const error = new Error([payload?.message || `Request failed (${response.status}).`, ...fieldMessages].join(" "));
    error.status = response.status;
    error.fields = payload?.errors || {};
    throw error;
  }
  return payload;
}

export function useSeo(title, description) {
  document.title = title ? `${title} | InnoVixus` : "InnoVixus — Technology, thoughtfully delivered";
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute("content", description);
  const canonical = document.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement("link"), { rel: "canonical" }));
  canonical.href = `${window.location.origin}${window.location.pathname}`;
  const socialTitle = document.querySelector('meta[property="og:title"]');
  if (socialTitle) socialTitle.setAttribute("content", document.title);
  const socialDescription = document.querySelector('meta[property="og:description"]');
  if (socialDescription && description) socialDescription.setAttribute("content", description);
}
