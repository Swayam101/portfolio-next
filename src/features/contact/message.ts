/** Shared contact-form rules (used by the API route and the form UI). */
export const CONTACT_LIMITS = {
  name: 120,
  email: 254,
  /** Telegram rejects messages over 4096 chars; this leaves room for the header lines. */
  message: 3500,
} as const;

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates untrusted input. Returns trimmed values or a user-facing error message. */
export function validateContact(body: unknown): { ok: true; value: ContactInput } | { ok: false; error: string } {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const value = { name: str(b.name), email: str(b.email), message: str(b.message) };

  if (!value.name || !value.email || !value.message) return { ok: false, error: "Name, email, and message are required." };
  if (value.name.length > CONTACT_LIMITS.name) return { ok: false, error: `Name must be under ${CONTACT_LIMITS.name} characters.` };
  if (value.email.length > CONTACT_LIMITS.email || !EMAIL_PATTERN.test(value.email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (value.message.length > CONTACT_LIMITS.message) {
    return { ok: false, error: `Message must be under ${CONTACT_LIMITS.message} characters.` };
  }
  return { ok: true, value };
}

/** Plain-text Telegram message (no parse_mode, so user text can't inject formatting). */
export function formatContactMessage({ name, email, message }: ContactInput, viaAgent: boolean): string {
  return [
    viaAgent ? "🤖 [AI Agent] Contact submission" : "📬 New contact form submission",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    ...(viaAgent ? ["Source: WebMCP / Automated Agent"] : []),
    "",
    "Message:",
    message,
  ].join("\n");
}
