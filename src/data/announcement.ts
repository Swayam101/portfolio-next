export interface Announcement {
  /** Short shout in the tape's badge, e.g. "New drop". */
  kicker: string;
  /** Headline that scrolls across the tape. */
  title: string;
  /** Where the tape links to (internal path or full URL). */
  href: string;
  /** Button text (default "Read it"). */
  cta?: string;
}

/** Set to false to hide the homepage announcement tape entirely. */
export const SHOW_ANNOUNCEMENT = true;

/**
 * Pin a custom announcement here. Leave as `null` to automatically
 * announce the newest published blog post.
 *
 * Example:
 *   export const PINNED_ANNOUNCEMENT: Announcement | null = {
 *     kicker: "Just dropped",
 *     title: "How I shipped a SaaS in 10 days",
 *     href: "/blog/shipping-a-saas-in-10-days",
 *     cta: "Read it",
 *   };
 */
export const PINNED_ANNOUNCEMENT: Announcement | null = null;
