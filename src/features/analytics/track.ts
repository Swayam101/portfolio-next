// The only event API for the site. Everything goes to Mixpanel; safe no-ops on the server.
import { trackMixpanel } from "./mixpanel";

// ── Content views ───────────────────────────────────────────
export function trackViewItem(
  itemId: string,
  itemName: string,
  itemCategory: "project" | "blog_post",
  itemListName?: string
) {
  trackMixpanel("View Item", { item_id: itemId, item_name: itemName, type: itemCategory, item_list_name: itemListName });
}

/** Fires once per threshold (25/50/75/100%) while reading a blog post. */
export function trackReadDepth(slug: string, percent: number) {
  trackMixpanel("Blog Read Depth", { slug, percent });
}

export function trackLanguageSelect(slug: string, language: string) {
  trackMixpanel("Select Blog Language", { slug, language });
}

// ── Navigation ──────────────────────────────────────────────
export type NavLocation = "header" | "floating_nav" | "footer" | "cta";

/** In-page section jumps and nav links (e.g. "About", "Writing"). */
export function trackNavClick(label: string, location: NavLocation, target?: string) {
  trackMixpanel("Click Nav", { label, location, target });
}

export function trackCaseStudyClick(slug: string, title: string) {
  trackMixpanel("Click Case Study", { slug, title });
}

export function trackAnnouncementClick(title: string, href: string) {
  trackMixpanel("Click Announcement", { title, destination: href });
}

export function trackExternalLink(linkType: string, destinationUrl: string, location?: string) {
  trackMixpanel("Click External Link", { link_type: linkType, destination: destinationUrl, location });
}

// ── Leads & contact ─────────────────────────────────────────
export function trackFormLead(formId: string) {
  trackMixpanel("Generate Lead", { source: "form", form_id: formId, form_name: "Portfolio Contact" });
}

export function trackCtaLead(ctaText: string, ctaLocation: string) {
  trackMixpanel("Generate Lead", { source: "cta", cta_text: ctaText, cta_location: ctaLocation });
}

/** A contact attempt that failed (validation, rate limit, delivery or network). */
export function trackContactError(status: number | "network", reason?: string) {
  trackMixpanel("Contact Form Error", { status, reason });
}

/** Someone chose to email instead of using the form ("mailto" click or "copy" of the address). */
export function trackEmailClick(location: string, action: "mailto" | "copy") {
  trackMixpanel("Click Email", { location, action });
}
