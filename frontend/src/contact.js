export function normalizePhone(value = "") {
  let digits = String(value).replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  return digits;
}

export function formatPhone(value = "") {
  const digits = normalizePhone(value);
  if (digits.startsWith("91") && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : "";
}

export const contactEmail = (
  import.meta.env.VITE_CONTACT_EMAIL ||
  "kartikgagneja001@gmail.com"
).trim();

export const contactPhone = normalizePhone(
  import.meta.env.VITE_CONTACT_PHONE ||
  import.meta.env.VITE_WHATSAPP_PHONE ||
  "9549462488"
);

export function gmailComposeUrl(email) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
}
