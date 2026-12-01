import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address.").max(254);
// Required text fields ko trim karke blank input aur max length validate karta hai.
const requiredText = (max) => z.string().trim().min(1, "This field is required.").max(max);

// Public contact/quote request ka accepted shape aur consent requirement.
export const inquiryInput = z.object({
  name: requiredText(120),
  email,
  phone: z.string().trim().max(40).optional().default(""),
  service: z.string().trim().max(120).optional().default(""),
  message: requiredText(5000),
  budget: z.string().trim().max(80).optional().default(""),
  timeline: z.string().trim().max(80).optional().default(""),
  kind: z.enum(["contact", "quote"]).default("contact"),
  consent: z.literal(true, { error: "Consent is required to submit this form." })
});

// Job application fields; resume upload middleware ke baad filename yahan validate hota hai.
export const applicationInput = z.object({
  job: z.string().regex(/^[a-f\d]{24}$/i, "Select a valid open role."),
  name: requiredText(120),
  email,
  phone: z.string().trim().max(40).optional().default(""),
  resume: requiredText(250),
  coverLetter: z.string().trim().max(5000).optional().default(""),
  consent: z.literal(true, { error: "Consent is required to submit this application." })
});

// Zod errors ko field-level details ke saath Express error handler tak forward karta hai.
export function parseInput(schema, input) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const error = new Error("Please correct the highlighted fields.");
    error.status = 400;
    error.details = parsed.error.flatten().fieldErrors;
    throw error;
  }
  return parsed.data;
}
