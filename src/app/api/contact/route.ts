import { NextRequest, NextResponse } from "next/server";
import { formatContactMessage, validateContact } from "@/features/contact/message";
import { isTelegramConfigured, sendTelegramMessage } from "@/features/contact/telegram";
import { isRateLimited } from "@/features/contact/rateLimit";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Contact form (and WebMCP agent tool) → Telegram chat. */
export async function POST(request: NextRequest) {
  if (!isTelegramConfigured()) return fail("The contact form is not configured right now.", 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  // Honeypot: a hidden field real visitors never fill. Pretend success so bots don't retry.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ success: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) return fail("Too many messages — please try again in a few minutes.", 429);

  const result = validateContact(body);
  if (!result.ok) return fail(result.error, 400);

  const viaAgent = body.agentInvoked === true || request.headers.get("x-agent-invoked") === "true";
  try {
    await sendTelegramMessage(formatContactMessage(result.value, viaAgent));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[API /api/contact]", err instanceof Error ? err.message : err);
    return fail("Couldn't deliver your message.", 502);
  }
}
