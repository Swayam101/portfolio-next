/** Telegram Bot API client for contact messages. Server-only. */
const API_BASE = process.env.TELEGRAM_API_BASE || "https://api.telegram.org"; // overridable for tests

export function isTelegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/** Sends a plain-text message to the configured chat. Throws on failure (never includes the token). */
export async function sendTelegramMessage(text: string): Promise<void> {
  const res = await fetch(`${API_BASE}/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
  if (!res.ok || !data?.ok) {
    throw new Error(`Telegram sendMessage failed (${res.status}): ${data?.description ?? "no description"}`);
  }
}
