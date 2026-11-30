/** Circular rotating text badge, e.g. "AVAILABLE FOR WORK ✦". */
export function SpinBadge({
  text,
  center = "🚀",
  size = 132,
  tone = "dark",
  className = "",
}: {
  text: string;
  center?: string;
  size?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const fg = tone === "dark" ? "var(--pale-sky)" : "var(--yale-blue)";
  const bg = tone === "dark" ? "var(--yale-blue)" : "var(--pale-sky)";
  return (
    <div
      className={`grid place-items-center rounded-full border-[2.5px] ${className}`}
      style={{ width: size, height: size, background: bg, borderColor: fg, boxShadow: "5px 5px 0 var(--pacific-blue)" }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full anim-spin-slow" aria-hidden>
        <defs>
          <path id="spin-badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fill={fg} style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 10, letterSpacing: 1.5 }}>
          <textPath href="#spin-badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="text-3xl anim-wiggle" aria-hidden>
        {center}
      </span>
      <span className="sr-only">{text}</span>
    </div>
  );
}
