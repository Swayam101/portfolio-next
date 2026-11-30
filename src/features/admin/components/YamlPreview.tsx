"use client";

import { useMemo } from "react";
import { load as yamlLoad } from "js-yaml";

interface PreviewData {
  BLOG_TITLE?: string;
  KICKER?: string;
  SUBTITLE?: string;
  CLOSING_QUOTE?: string;
  SIDEBAR_TOC?: { NUM: string; TITLE: string }[];
  SECTIONS?: {
    SECTION: {
      NUM: string;
      TITLE: string;
      DROP_CAP: boolean;
      CONTENT: string;
      COMPONENTS?: unknown[];
    };
  }[];
}

function parseYamlSafe(raw: string): { data: PreviewData | null; error: string | null } {
  try {
    const data = yamlLoad(raw) as PreviewData;
    if (!data || typeof data !== "object") return { data: null, error: "Empty or invalid YAML" };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Parse error" };
  }
}

function normaliseComp(raw: Record<string, unknown>): { type: string; data: Record<string, unknown> } | null {
  if (typeof raw.type === "string") {
    return { type: raw.type.toUpperCase(), data: raw };
  }
  const key = Object.keys(raw).find((k) =>
    ["IMAGE", "STAT_STRIP", "GRID", "CALLOUT", "PULL_QUOTE"].includes(k.toUpperCase())
  );
  if (key) return { type: key.toUpperCase(), data: (raw[key] ?? {}) as Record<string, unknown> };
  return null;
}

function PreviewComponent({ comp, figNum }: { comp: Record<string, unknown>; figNum: number }) {
  const norm = normaliseComp(comp);
  if (!norm) return null;

  const { type, data: d } = norm;

  if (type === "IMAGE") {
    const title = ((d.CAPTION ?? d.TITLE) as string) ?? "";
    const desc = (d.DESCRIPTION as string) ?? "";
    const aspect = (d.ASPECT as string) ?? "wide";
    const aspectW = aspect === "hero" ? "16/9" : aspect === "square" ? "1/1" : "3/2";
    return (
      <div style={{ margin: "16px 0", border: "1px solid var(--rule-soft)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ background: "var(--mist)", aspectRatio: aspectW, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: "monospace", fontSize: 11, color: "var(--slate-muted)", textAlign: "center", padding: 12 }}>
            {desc || title || "Image"}
          </span>
        </div>
        <div style={{ padding: "8px 12px", background: "var(--paper)", borderTop: "1px solid var(--rule-soft)" }}>
          <span style={{ fontFamily: "monospace", fontSize: 10, color: "var(--slate-muted)" }}>
            Fig. {figNum} — {title}
          </span>
        </div>
      </div>
    );
  }

  if (type === "STAT_STRIP") {
    const stats = (d.STATS as { NUM?: string; VALUE?: string; LABEL?: string }[]) ?? [];
    return (
      <div style={{ margin: "16px 0", display: "grid", gridTemplateColumns: `repeat(${Math.min(stats.length, 4)}, 1fr)`, gap: 1, background: "var(--rule-soft)", border: "1px solid var(--rule-soft)", borderRadius: 4, overflow: "hidden" }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: "var(--paper)", padding: "14px 12px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 900, color: "var(--ink)" }}>
              {s.NUM ?? s.VALUE ?? ""}
            </div>
            <div style={{ fontFamily: "monospace", fontSize: 9, color: "var(--slate-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {s.LABEL ?? ""}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "GRID") {
    const items = (d.ITEMS as { NUM?: string; LABEL?: string; TITLE?: string; BODY?: string }[]) ?? [];
    return (
      <div style={{ margin: "16px 0", display: "grid", gridTemplateColumns: items.length === 1 ? "1fr" : "1fr 1fr", gap: 1, background: "var(--rule-soft)", border: "1px solid var(--rule-soft)", borderRadius: 4, overflow: "hidden" }}>
        {items.map((item, i) => (
          <div key={i} style={{ background: "var(--paper)", padding: 16, position: "relative" }}>
            <span style={{ position: "absolute", top: 4, right: 8, fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 36, fontWeight: 900, color: "var(--mist-light)" }}>
              {item.NUM ?? ""}
            </span>
            <div style={{ fontFamily: "monospace", fontSize: 9, color: "var(--teal)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 4 }}>
              {item.LABEL ?? ""}
            </div>
            <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 14, fontWeight: 700, color: "var(--ink)", marginBottom: 4 }}>
              {item.TITLE ?? ""}
            </div>
            <div style={{ fontSize: 12, color: "var(--slate)", lineHeight: 1.5 }}>
              {item.BODY ?? ""}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "CALLOUT") {
    const style = (d.STYLE as string) ?? "gold";
    const text = (d.TEXT as string) ?? "";
    return (
      <div style={{ margin: "16px 0", padding: "14px 16px", background: "var(--paper-tint)", borderLeft: `4px solid ${style === "red" ? "var(--ink)" : "var(--gold)"}`, borderRadius: 2 }}>
        <p style={{ margin: 0, fontSize: 14, color: "var(--ink)", lineHeight: 1.6 }}>{text}</p>
      </div>
    );
  }

  if (type === "PULL_QUOTE") {
    const text = (d.TEXT as string) ?? "";
    return (
      <div style={{ margin: "16px 0", padding: "18px 20px 18px 28px", background: "var(--ink)", borderRadius: 4, position: "relative" }}>
        <span style={{ position: "absolute", top: 4, left: 8, fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 56, color: "var(--teal)", opacity: 0.6, lineHeight: 1 }}>
          &ldquo;
        </span>
        <p style={{ margin: 0, fontFamily: "'Source Serif 4', Georgia, serif", fontStyle: "italic", fontSize: 15, color: "var(--mist)", lineHeight: 1.6, position: "relative" }}>
          {text}
        </p>
      </div>
    );
  }

  return null;
}

type PreviewSection = PreviewData["SECTIONS"] extends (infer T)[] | undefined ? T : never;

const countImages = (s: PreviewSection) =>
  ((s.SECTION.COMPONENTS ?? []) as Record<string, unknown>[]).filter((c) => normaliseComp(c)?.type === "IMAGE").length;

function RenderSection({ s, isFirst, firstFigure }: { s: PreviewSection; isFirst: boolean; firstFigure: number }) {
  const sec = s.SECTION;
  const paragraphs = (sec.CONTENT ?? "").split(/\n\n+/).filter(Boolean);
  const components = (sec.COMPONENTS ?? []) as Record<string, unknown>[];

  const imageComponents: { comp: Record<string, unknown>; fig: number }[] = [];
  const nonImageComponents: { comp: Record<string, unknown>; index: number }[] = [];

  let fig = firstFigure - 1;
  for (const comp of components) {
    const norm = normaliseComp(comp);
    if (norm?.type === "IMAGE") {
      fig++;
      imageComponents.push({ comp, fig });
    } else {
      nonImageComponents.push({ comp, index: nonImageComponents.length });
    }
  }

  const imageByPlacement = new Map<string, { comp: Record<string, unknown>; fig: number }[]>();
  for (const ic of imageComponents) {
    const norm = normaliseComp(ic.comp);
    const placement = (norm?.data.PLACEMENT as string) ?? "end_of_section";
    if (!imageByPlacement.has(placement)) imageByPlacement.set(placement, []);
    imageByPlacement.get(placement)!.push(ic);
  }

  const afterIntro = imageByPlacement.get("after_intro") ?? [];
  const afterFirst = imageByPlacement.get("after_first_para") ?? [];
  const endOfSection = imageByPlacement.get("end_of_section") ?? [];
  const rest = imageComponents.filter(
    (ic) => {
      const norm = normaliseComp(ic.comp);
      const p = (norm?.data.PLACEMENT as string) ?? "end_of_section";
      return p !== "after_intro" && p !== "after_first_para" && p !== "end_of_section";
    }
  );

  let nonImageIdx = 0;

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ marginBottom: 12 }}>
        <span style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--teal)" }}>
          § {sec.NUM}
        </span>
        <h3 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 20, fontWeight: 700, color: "var(--ink)", margin: "4px 0 0", lineHeight: 1.2 }}>
          {sec.TITLE}
        </h3>
      </div>

      {afterIntro.map((ic) => (
        <PreviewComponent key={`ai-${ic.fig}`} comp={ic.comp} figNum={ic.fig} />
      ))}

      {paragraphs.map((para, i) => (
        <div key={i}>
          <p
            style={{
              fontFamily: "'Source Serif 4', Georgia, serif",
              fontSize: 16,
              lineHeight: 1.8,
              color: "var(--slate-dark)",
              margin: "0 0 1.2em",
              ...(isFirst && i === 0 ? { fontWeight: 600 } : {}),
            }}
          >
            {para}
          </p>
          {i === 0 && afterFirst.map((ic) => (
            <PreviewComponent key={`af-${ic.fig}`} comp={ic.comp} figNum={ic.fig} />
          ))}
          {i === 0 && nonImageComponents.length > 0 && (
            <>
              {nonImageComponents.map((nc) => {
                const idx = nonImageIdx++;
                return <PreviewComponent key={`nc-${idx}`} comp={nc.comp} figNum={0} />;
              })}
            </>
          )}
        </div>
      ))}

      {paragraphs.length === 0 && nonImageComponents.map((nc, idx) => (
        <PreviewComponent key={`nc-${idx}`} comp={nc.comp} figNum={0} />
      ))}

      {endOfSection.map((ic) => (
        <PreviewComponent key={`eos-${ic.fig}`} comp={ic.comp} figNum={ic.fig} />
      ))}
      {rest.map((ic) => (
        <PreviewComponent key={`r-${ic.fig}`} comp={ic.comp} figNum={ic.fig} />
      ))}
    </div>
  );
}

export function YamlPreview({ yaml }: { yaml: string }) {
  const { data, error } = useMemo(() => parseYamlSafe(yaml), [yaml]);

  if (error) {
    return (
      <div style={{ padding: 20, fontFamily: "monospace", fontSize: 12, color: "var(--danger)" }}>
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: 20, fontFamily: "monospace", fontSize: 12, color: "var(--slate)" }}>
        Nothing to preview
      </div>
    );
  }

  const sections = data.SECTIONS ?? [];
  const firstFigures = sections.map((_, i) => 1 + sections.slice(0, i).reduce((n, sec) => n + countImages(sec), 0));

  return (
    <div style={{ padding: "20px 24px", overflowY: "auto", height: "100%", fontFamily: "'Source Serif 4', Georgia, serif" }}>
      {data.KICKER && (
        <div style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--teal-light)", marginBottom: 8 }}>
          {data.KICKER}
        </div>
      )}
      {data.BLOG_TITLE && (
        <h1 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 900, color: "var(--ink)", lineHeight: 1.1, margin: "0 0 12px" }}>
          {data.BLOG_TITLE}
        </h1>
      )}
      {data.SUBTITLE && (
        <p style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 15, fontStyle: "italic", color: "var(--slate)", margin: "0 0 24px", paddingLeft: 14, borderLeft: "2px solid var(--teal)" }}>
          {data.SUBTITLE}
        </p>
      )}

      {data.SIDEBAR_TOC && data.SIDEBAR_TOC.length > 0 && (
        <div style={{ marginBottom: 24, padding: "10px 14px", background: "var(--paper-tint)", border: "1px solid var(--rule-soft)", borderRadius: 4 }}>
          <div style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--teal)", marginBottom: 6 }}>Contents</div>
          {data.SIDEBAR_TOC.map((item, i) => (
            <div key={i} style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 13, color: "var(--slate-dark)", padding: "3px 0" }}>
              <span style={{ fontFamily: "monospace", fontSize: 10, color: "var(--teal)", marginRight: 8 }}>{item.NUM}</span>
              {item.TITLE}
            </div>
          ))}
        </div>
      )}

      {sections.map((s, i) => (
        <RenderSection key={i} s={s} isFirst={i === 0} firstFigure={firstFigures[i]} />
      ))}

      {data.CLOSING_QUOTE && (
        <div style={{ marginTop: 32, padding: "20px 24px", background: "var(--ink)", borderRadius: 4, textAlign: "center" }}>
          <p style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 17, fontStyle: "italic", color: "var(--mist)", lineHeight: 1.5, margin: 0 }}>
            &ldquo;{data.CLOSING_QUOTE}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}
