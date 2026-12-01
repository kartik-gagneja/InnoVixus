import nodemailer from "nodemailer";

let transport;

// SMTP config na ho to app bina mail notification ke chal sakti hai; transport lazily create hota hai.
function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) return null;
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined
  });
  return transport;
}

// Team ko submission notification bhejta hai; mail fail ho to saved request ko rollback nahi karta.
export async function notifyTeam(subject, text) {
  const mailer = getTransport();
  if (!mailer) return { sent: false, configured: false };
  try {
    await mailer.sendMail({ from: process.env.SMTP_FROM, to: process.env.NOTIFICATION_EMAIL || process.env.SMTP_FROM, subject, text });
    return { sent: true, configured: true };
  } catch (error) {
    console.error("Email notification failed:", error.message);
    return { sent: false, configured: true };
  }
}
