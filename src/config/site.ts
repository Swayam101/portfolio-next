/** Site-wide identity, links and third-party IDs. Change values here only. */
export const SITE = {
  url: "https://www.swayam.cyou",
  domain: "swayam.cyou",
  name: "Swayam",
  authorName: "Swayam Prajapat",
  email: "swayamprajapat21@gmail.com",
  twitterHandle: "@swayam_dev",
  /** Positioning — keep the primary keyword ("freelance web developer in Indore") intact. */
  role: "Freelance Web Developer",
  tagline: "Freelance web developer in Indore helping businesses get online and get customers.",
  location: { city: "Indore", region: "Madhya Pradesh", country: "India", countryCode: "IN" },
  /** Where clients come from, most local first (used for areaServed in structured data). */
  areaServed: ["Indore", "Madhya Pradesh", "India"],
} as const;

export const SOCIAL = {
  github: "https://github.com/Swayam101",
  linkedin: "https://www.linkedin.com/in/swayam-prajapat",
  x: "https://x.com/SPrajapat16530",
  telegram: "https://t.me/Sammy101X",
  whatsapp: "https://wa.me/919630033011", // Add your WhatsApp number here
} as const;

export const SOCIAL_LINKS = [
  { href: SOCIAL.github, label: "GitHub", icon: "github" },
  { href: SOCIAL.linkedin, label: "LinkedIn", icon: "linkedin" },
  { href: SOCIAL.x, label: "X", icon: "x" },
  { href: `mailto:${SITE.email}`, label: "Email", icon: "email" },
  { href: SOCIAL.telegram, label: "Telegram", icon: "telegram" },
] as const;

export const ANALYTICS = {
  mixpanelToken: "c7399c49749641e74790c433edda881f",
} as const;

/** Absolute URL for a site path, e.g. `absoluteUrl("/blog")`. */
export const absoluteUrl = (path = "") => `${SITE.url}${path}`;
