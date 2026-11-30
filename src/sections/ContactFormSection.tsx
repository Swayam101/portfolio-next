"use client";

import { useEffect, useRef, useState } from "react";
import { trackContactError, trackEmailClick, trackFormLead } from "@/features/analytics/track";
import { registerContactAgentTool } from "@/features/contact/agentTool";
import { CONTACT_LIMITS } from "@/features/contact/message";
import { SITE } from "@/config/site";
import { gsap } from "@/lib/gsap";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { usePopIn } from "@/hooks/usePopIn";

const TRUST = [
  { icon: "🛡️", label: "Spam-free" },
  { icon: "⚡", label: "Reply within 24h" },
  { icon: "🔒", label: "Secure & private" },
];

export function ContactFormSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  usePopIn(introRef);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [errorText, setErrorText] = useState<string | null>(null);
  /** Honeypot — hidden from people; bots that fill it are silently dropped by the API. */
  const [website, setWebsite] = useState("");

  useEffect(() => {
    const form = formRef.current;
    const section = sectionRef.current;
    if (!form || !section) return;

    // Animate form on scroll
    gsap.fromTo(
      form,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { 
          trigger: section, 
          start: "top 80%" 
        },
      }
    );

    registerContactAgentTool();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorText(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, website }),
      });
      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", message: "" });
        trackFormLead("contact_form");
      } else {
        const data = await res.json().catch(() => ({}));
        const reason = typeof data.error === "string" ? data.error : undefined;
        trackContactError(res.status, reason);
        setErrorText(reason ?? null);
        setStatus("error");
      }
    } catch {
      trackContactError("network");
      setStatus("error");
    }
  }

  const disabled = status === "sending";
  const update = (key: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((p) => ({ ...p, [key]: e.target.value }));
    // Editing after a send/failure starts a fresh message: reset the button and banners.
    if (status === "success" || status === "error") setStatus("idle");
  };

  return (
    <section id="contact-form" ref={sectionRef} className="relative w-full bg-[var(--frozen-water)] py-20 sm:py-28 px-6 overflow-hidden">
      <span aria-hidden className="absolute top-16 right-[12%] text-[var(--pacific-blue)] text-2xl select-none">✦</span>
      <span aria-hidden className="absolute bottom-20 left-[8%] text-[var(--pacific-blue)] text-xl select-none">✦</span>

      <div className="max-w-6xl mx-auto grid gap-14 lg:gap-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center">
        {/* Intro */}
        <div className="flex flex-col gap-7">
          <SectionTitle eyebrow="03 · Inbox open" lead="Drop me" highlight="a line" />
          <div ref={introRef} className="flex flex-col gap-7">
            <p data-pop className="m-0 sn-pro text-lg leading-relaxed text-[rgba(var(--yale-blue-rgb),0.8)] max-w-md">
              Need a website, an app or more customers from Google? Tell me what you&apos;re building — it lands straight
              in my inbox and I reply within 24 hours. Based in Indore, working across India.
            </p>
            <ul className="flex flex-wrap gap-3 m-0 p-0 list-none">
              {TRUST.map(({ icon, label }, i) => (
                <li key={label} data-pop>
                  <span
                    className="sticker inline-flex items-center gap-2 px-3.5 py-1.5 sn-pro font-semibold text-[var(--yale-blue)] bg-white"
                    style={{ ["--tilt" as string]: `${[-2, 1.5, -1][i]}deg`, boxShadow: "3px 3px 0 var(--yale-blue)" }}
                  >
                    <span aria-hidden>{icon}</span>
                    {label}
                  </span>
                </li>
              ))}
            </ul>
            <div data-pop>
              <p className="m-0 mb-2 font-['Bebas_Neue'] tracking-[0.2em] text-[var(--fresh-sky)]">Prefer email?</p>
              <a
                href={`mailto:${SITE.email}`}
                onClick={() => trackEmailClick("contact_section", "mailto")}
                className="inline-block max-w-full break-all text-base sm:text-2xl font-bold text-[var(--yale-blue)] underline decoration-[var(--pacific-blue)] decoration-4 underline-offset-[6px] hover:text-[var(--fresh-sky)]"
              >
                {SITE.email}
              </a>
            </div>
          </div>
        </div>

        {/* Message window */}
        <div ref={formRef} style={{ opacity: 0 }}>
        <form
          onSubmit={handleSubmit}
          className="sticker bg-[var(--pale-sky)] overflow-hidden"
          style={{ ["--tilt" as string]: "1deg", boxShadow: "8px 8px 0 var(--yale-blue)" }}
          {...{
            toolname: "send_contact_message",
            tooldescription: `Send a direct message or project inquiry to ${SITE.authorName}`,
          }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 px-5 py-3 bg-[var(--yale-blue)] border-b-[2.5px] border-[var(--yale-blue)]">
            <span className="w-3 h-3 rounded-full bg-[var(--danger)]" />
            <span className="w-3 h-3 rounded-full bg-[var(--gold)]" />
            <span className="w-3 h-3 rounded-full bg-emerald-400" />
            <span className="ml-3 font-mono text-sm text-[var(--pale-sky)]">
              new_message.txt<span className="anim-blink">▍</span>
            </span>
          </div>

          <div className="p-5 sm:p-8 flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="font-bold text-lg text-[var(--yale-blue)]">Your name</span>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Ada Lovelace"
                  value={formData.name}
                  onChange={update("name")}
                  required
                  maxLength={CONTACT_LIMITS.name}
                  autoComplete="name"
                  disabled={disabled}
                  {...{ toolparamdescription: "Sender's full name" }}
                  className="field"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-bold text-lg text-[var(--yale-blue)]">Your email</span>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="ada@startup.com"
                  value={formData.email}
                  onChange={update("email")}
                  required
                  maxLength={CONTACT_LIMITS.email}
                  autoComplete="email"
                  disabled={disabled}
                  {...{ toolparamdescription: "Sender's email address for follow-up reply" }}
                  className="field"
                />
              </label>
            </div>
            <label className="flex flex-col gap-2">
              <span className="font-bold text-lg text-[var(--yale-blue)]">What are we building?</span>
              <textarea
                id="message"
                name="message"
                placeholder="The idea, the deadline, the dream…"
                value={formData.message}
                onChange={update("message")}
                required
                maxLength={CONTACT_LIMITS.message}
                rows={5}
                disabled={disabled}
                {...{ toolparamdescription: "Detailed project inquiry or message" }}
                className="field resize-none"
              />
              <span
                className="self-end sn-pro text-xs"
                style={{ color: formData.message.length > CONTACT_LIMITS.message * 0.9 ? "var(--danger)" : "rgba(var(--yale-blue-rgb),0.5)" }}
              >
                {formData.message.length} / {CONTACT_LIMITS.message}
              </span>
            </label>

            {/* Honeypot field: off-screen, not focusable, ignored by screen readers */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              className="absolute -left-[9999px] w-px h-px opacity-0"
            />

            <button type="submit" disabled={disabled} className="chunky-btn chunky-btn--dark w-full text-xl py-4 mt-1">
              {status === "sending" ? "Beaming it over…" : status === "success" ? "Sent! ✓" : "Send it 🚀"}
            </button>

            {status === "success" && (
              <p role="status" className="m-0 p-4 rounded-xl border-[2.5px] border-emerald-600 bg-emerald-50 text-emerald-800 sn-pro font-medium text-center">
                ✓ Message received! I&apos;ll get back to you within 24 hours.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="m-0 p-4 rounded-xl border-[2.5px] border-[var(--danger)] bg-red-50 text-red-800 sn-pro text-center">
                {errorText ?? "Something glitched."} Try{" "}
                <a href={`mailto:${SITE.email}`} onClick={() => trackEmailClick("contact_error", "mailto")} className="underline font-semibold">
                  emailing me directly
                </a>
                .
              </p>
            )}
          </div>
        </form>
        </div>
      </div>
    </section>
  );
}
