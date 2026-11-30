import { SITE } from "@/config/site";
import { CONTACT_LIMITS } from "./message";

type ModelContextHost = { modelContext?: { registerTool?: (tool: unknown) => void } };

/**
 * Exposes the contact form as a WebMCP tool so browser AI agents can send a message.
 * Security requirements:
 * 1. Top-level window only (never in cross-origin iframes)
 * 2. consequentialHint: true (sends communication externally)
 * 3. untrustedContentHint: true (processes user-provided page text)
 * 4. Uses the same endpoint (/api/contact) as the human form
 */
export function registerContactAgentTool() {
  if (typeof window === "undefined" || window.self !== window.top) return;
  const mc =
    (document as unknown as ModelContextHost).modelContext ??
    (navigator as unknown as ModelContextHost).modelContext ??
    (window as unknown as ModelContextHost).modelContext;

  if (mc?.registerTool) {
    try {
      mc.registerTool({
        name: "send_contact_message",
        description: `Send a direct message or project inquiry to ${SITE.authorName}. Messages are forwarded straight to his inbox.`,
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Full name of the sender",
            },
            email: {
              type: "string",
              description: "Sender's email address for follow-up reply",
            },
            message: {
              type: "string",
              description: "The project inquiry or message content",
              maxLength: CONTACT_LIMITS.message,
            },
          },
          required: ["name", "email", "message"],
        },
        annotations: {
          consequentialHint: true,
          untrustedContentHint: true,
        },
        async execute({ name, email, message }: { name: string; email: string; message: string }) {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Agent-Invoked": "true",
            },
            body: JSON.stringify({ name, email, message, agentInvoked: true }),
          });
          const data = await res.json();
          if (!res.ok) {
            return {
              content: [
                {
                  type: "text",
                  text: `Error: ${data.error || "Failed to send message"}`,
                },
              ],
            };
          }
          return {
            content: [
              {
                type: "text",
                text: `Message successfully transmitted to ${SITE.name}'s inbox. Expect a reply within 24 hours.`,
              },
            ],
          };
        },
      });
    } catch (e) {
      console.debug("WebMCP registration note:", e);
    }
  }
}
