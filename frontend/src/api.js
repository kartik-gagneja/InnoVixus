// Env variable set ho to deployed backend, warna same-origin /api path use hota hai.
const API_BASE = (
  import.meta.env.VITE_API_BASE ||
  "https://innovixus-api.onrender.com"
).replace(/\/+$/, "");

export function assetUrl(url) {
  return typeof url === "string" && url.startsWith("/media/")
    ? `${API_BASE}${url}`
    : url;
}

// Backend requests ke liye shared helper: session cookies bhejta aur API errors ko readable banata hai.
export async function api(path, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API_BASE}/api${path}`, {
    credentials: "include",
    ...options,
    headers: {
      // FormData browser khud multipart boundary set karta hai; JSON ke liye content type explicitly set hota hai.
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  const payload = response.headers
    .get("content-type")
    ?.includes("application/json")
    ? await response.json()
    : null;
  if (!response.ok) {
    // Backend ke general aur field-level validation messages ko ek readable error mein jodte hain.
    const fieldMessages = Object.values(payload?.errors || {})
      .flat()
      .filter(Boolean);
    const error = new Error(
      [
        payload?.message || `Request failed (${response.status}).`,
        ...fieldMessages,
      ].join(" "),
    );
    error.status = response.status;
    error.fields = payload?.errors || {};
    throw error;
  }
  return payload;
}

// Har route change/render ke liye title, description aur canonical/social metadata sync karta hai.
export function useSeo(title, description) {
  document.title = title
    ? `${title} | InnoVixus`
    : "InnoVixus — Technology, thoughtfully delivered";
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute("content", description);
  const canonical =
    document.querySelector('link[rel="canonical"]') ||
    document.head.appendChild(
      Object.assign(document.createElement("link"), { rel: "canonical" }),
    );
  canonical.href = `${window.location.origin}${window.location.pathname}`;
  const socialTitle = document.querySelector('meta[property="og:title"]');
  if (socialTitle) socialTitle.setAttribute("content", document.title);
  const socialDescription = document.querySelector(
    'meta[property="og:description"]',
  );
  if (socialDescription && description)
    socialDescription.setAttribute("content", description);
}
