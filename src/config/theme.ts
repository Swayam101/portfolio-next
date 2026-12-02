/**
 * The only place colours are defined.
 *
 * - In CSS / className / style props use the generated variables:
 *   `var(--teal)` or, for transparency, `rgba(var(--teal-rgb), 0.2)`.
 * - Use `palette.*` directly only where CSS variables cannot work
 *   (OG images, manifest, viewport meta, hex-alpha string concatenation).
 *
 * Variable names are the kebab-case form of the keys below
 * (e.g. `pacificBlue` → `--pacific-blue`, `--pacific-blue-rgb`).
 */
export const palette = {
  // ── Core Portfolio Colors (simplified) ──────────────────────
  frozenWater: "#bee9e8", // main background
  pacificBlue: "#62b6cb", // secondary accent (strokes, hover states)
  yaleBlue: "#1b4965", // primary (text, borders, buttons)
  paleSky: "#cae9ff", // card surfaces, soft backgrounds
  
  // Merged: freshSky merged into pacificBlue (they were too similar)
  freshSky: "#62b6cb", // kept for backward compatibility → now same as pacificBlue
  
  // Wood tones (CTA puppet stick)
  woodLight: "#5c4033",
  wood: "#3d2817",
  woodDark: "#2d1f12",

  // ── Editorial (blog + admin) ──────────────────
  teal: "#5bbfbf",
  tealLight: "#8dd9d9",
  tealSoft: "#4a9a9a",
  tealMuted: "#4a8a8a",
  tealDark: "#2e7a7a",

  ink: "#1a2e3b",
  inkPanel: "#111f2a",
  inkOverlay: "#0e1f2a",
  inkDeep: "#0d1b24",
  inkInput: "#0a151d",
  glowStart: "#1a4a5a",
  glowEnd: "#0a1f2a",

  slateDeep: "#2a5a6a",
  slateDim: "#3a6a7a",
  slateDark: "#2e4a5a",
  slate: "#4a6a7a",
  slateSoft: "#5a7a8a",
  slateMuted: "#6a8a9a",
  slateLight: "#8aaab8",
  slatePale: "#a0c0c8",

  rule: "#b8dede",
  ruleSoft: "#c8e8e8",
  ruleFaint: "#ddf0f0",
  ruleLight: "#e0f0f0",

  mist: "#d4f0f0",
  mistLight: "#e2f3f3",
  calloutBg: "#e6f5f5",
  paperTint: "#edf8f8",
  paper: "#f2fafa",

  gold: "#d4891a",
  danger: "#cb6666",
  dangerBg: "#4a1a1a",
  invalidBg: "#2a0d0d",
  successBg: "#1a4a3a",
  validBg: "#0d2a1a",
} as const;

export type ColorName = keyof typeof palette;

const toKebab = (name: string) => name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

const toRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

/** `:root { --name: #hex; --name-rgb: r, g, b; … }` — injected once by the root layout. */
export const themeCss = `:root{${Object.entries(palette)
  .map(([name, hex]) => `--${toKebab(name)}:${hex};--${toKebab(name)}-rgb:${toRgb(hex)};`)
  .join("")}}`;

/** Literal `rgba(...)` string — for contexts without CSS variables (OG images). */
export const rgba = (name: ColorName, alpha: number) => `rgba(${toRgb(palette[name])}, ${alpha})`;
