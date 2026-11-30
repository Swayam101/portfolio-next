import type { Service } from "@/data/services";

export function ServiceCard({ service, tilt }: { service: Service; tilt: number }) {
  return (
    <article className="sticker sticker-hover p-5 h-full" style={{ ["--tilt" as string]: `${tilt}deg` }}>
      <div className="flex items-center gap-3 mb-2">
        <span className="grid place-items-center w-11 h-11 shrink-0 rounded-full bg-[var(--frozen-water)] border-2 border-[var(--yale-blue)] text-xl">
          {service.icon}
        </span>
        <h3 className="font-bold text-2xl leading-tight text-[var(--yale-blue)] m-0">{service.title}</h3>
      </div>
      <p className="m-0 mb-2 sn-pro font-semibold text-[0.95rem] text-[var(--yale-blue)]">{service.summary}</p>
      <ul className="sn-pro text-[var(--yale-blue)] text-[0.9rem] space-y-1 m-0 p-0 list-none opacity-85">
        {service.points.map((point) => (
          <li key={point} className="flex gap-2">
            <span className="text-[var(--fresh-sky)] font-bold">→</span>
            {point}
          </li>
        ))}
      </ul>
    </article>
  );
}
