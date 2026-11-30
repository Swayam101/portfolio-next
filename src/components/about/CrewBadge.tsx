import Image from "next/image";
import { SITE } from "@/config/site";

const ROWS = [
  ["Role", "Website & app developer"],
  ["Mission", "Get businesses online"],
  ["Base", `${SITE.location.city}, MP · India`],
  ["Fuel", "Coffee & deadlines"],
] as const;

/** Space-crew ID card. */
export function CrewBadge() {
  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      {/* Lanyard clip */}
      <div className="absolute left-1/2 -top-7 -translate-x-1/2 w-16 h-10 rounded-t-xl border-[2.5px] border-b-0 border-[var(--yale-blue)] bg-[var(--pacific-blue)]" />
      <div className="sticker sticker-dark sticker-hover relative p-6 pt-8" style={{ ["--tilt" as string]: "-3deg" }}>
        <div className="absolute left-1/2 top-3 -translate-x-1/2 w-10 h-2 rounded-full bg-[var(--frozen-water)]" />

        <div className="flex items-center justify-between font-['Bebas_Neue'] tracking-[0.2em] text-sm text-[var(--pacific-blue)] mb-4">
          <span>Crew ID // 001</span>
          <span className="flex items-center gap-1.5 text-[var(--frozen-water)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 anim-blink" />
            Building
          </span>
        </div>

        <div className="flex items-center gap-4 mb-5">
          <div className="relative w-24 h-24 shrink-0 rounded-full overflow-hidden border-[3px] border-[var(--pale-sky)] bg-[var(--frozen-water)]">
            <Image src="/cta.webp" alt={`${SITE.authorName}, full-stack developer`} fill sizes="96px" className="object-cover object-top scale-125" />
          </div>
          <div>
            <p className="m-0 text-3xl font-bold text-[var(--pale-sky)] leading-none">{SITE.name}</p>
            <p className="m-0 mt-1 text-xl font-bold text-[var(--pacific-blue)] leading-none">
              {SITE.authorName.split(" ").slice(1).join(" ")}
            </p>
          </div>
        </div>

        <dl className="m-0 divide-y divide-[rgba(var(--pacific-blue-rgb),0.35)] font-mono text-sm">
          {ROWS.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="uppercase tracking-wider text-[var(--pacific-blue)]">{k}</dt>
              <dd className="m-0 text-right text-[var(--frozen-water)]">{v}</dd>
            </div>
          ))}
        </dl>

        {/* Barcode */}
        <div
          aria-hidden
          className="mt-5 h-9 rounded-md opacity-80"
          style={{
            background:
              "repeating-linear-gradient(90deg, var(--pale-sky) 0 3px, transparent 3px 5px, var(--pale-sky) 5px 6px, transparent 6px 10px, var(--pale-sky) 10px 14px, transparent 14px 16px)",
          }}
        />
      </div>
    </div>
  );
}
