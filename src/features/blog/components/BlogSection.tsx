import React from "react";
import type { BlogSection as BlogSectionType, BlogComponent } from "@/features/blog/types";
import {
  ImageBlock,
  StatStripResponsive,
  GridBlock,
  Callout,
  PullQuote,
} from "./BlogComponents";
import { parseInlineMarkdown } from "@/features/blog/inlineMarkdown";
import { hasRealImageSrc } from "@/features/blog/parseYaml";

interface Props {
  section: BlogSectionType;
  sectionIndex: number;
  /** Figure number of this section's first image (figures are numbered across the whole post). */
  firstFigure: number;
}

/** Images without a real SRC are unfinished — never show them to readers. */
export const isPublishable = (c: BlogComponent) => c.type !== "IMAGE" || hasRealImageSrc(c.SRC);

export function BlogSection({ section, sectionIndex, firstFigure }: Props) {
  const s = section.SECTION;
  const paragraphs = s.CONTENT.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean);
  const components = s.COMPONENTS.filter(isPublishable);

  const afterIntro = components.filter(
    (c) => c.type === "IMAGE" && (c as { PLACEMENT: string }).PLACEMENT === "after_intro"
  );
  const afterFirst = components.filter(
    (c) => c.type === "IMAGE" && (c as { PLACEMENT: string }).PLACEMENT === "after_first_para"
  );
  const rest = components.filter(
    (c) =>
      c.type !== "IMAGE" ||
      ((c as { PLACEMENT: string }).PLACEMENT !== "after_intro" &&
        (c as { PLACEMENT: string }).PLACEMENT !== "after_first_para")
  );

  // Assign figure numbers once, in document order, before rendering
  const figureNumbers = new Map<BlogComponent, number>();
  let n = firstFigure - 1;
  [...afterIntro, ...afterFirst, ...rest]
    .filter((c) => c.type === "IMAGE")
    .forEach((c) => figureNumbers.set(c, ++n));

  const renderComponent = (comp: BlogComponent, key: number | string) => {
    switch (comp.type) {
      case "IMAGE":
        return (
          <ImageBlock
            key={key}
            component={comp}
            figNum={figureNumbers.get(comp) ?? 0}
          />
        );
      case "STAT_STRIP":
        return <StatStripResponsive key={key} component={comp} />;
      case "GRID":
        return <GridBlock key={key} component={comp} />;
      case "CALLOUT":
        return <Callout key={key} component={comp} />;
      case "PULL_QUOTE":
        return <PullQuote key={key} component={comp} />;
      default:
        return null;
    }
  };

  const sectionId = `s${sectionIndex + 1}`;
  const isFirst = sectionIndex === 0;

  return (
    <section id={sectionId} className={isFirst ? "" : "mt-10 sm:mt-14"}>
      {/* Section heading */}
      <div
        className={`mb-4 sm:mb-5 ${isFirst ? "" : "pt-8 sm:pt-10 border-t border-[var(--rule)]"
          }`}
      >
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[var(--teal)] block mb-[7px]">
          § {s.NUM}
        </span>
        <h2
          className="font-serif font-bold text-[var(--ink)] leading-[1.2] m-0"
          style={{ fontSize: "clamp(20px, 3.5vw, 26px)" }}
        >
          {s.TITLE}
        </h2>
      </div>

      {/* Components after_intro */}
      {afterIntro.map((c, i) => renderComponent(c, `ai-${i}`))}

      {/* Prose paragraphs */}
      {paragraphs.map((para, i) => (
        <React.Fragment key={i}>
          <p
            className={`mb-[1.4em] text-[var(--slate-dark)] leading-[1.8] ${s.DROP_CAP && i === 0 ? "drop-cap" : ""
              }`}
            style={{ fontSize: "clamp(16px, 2.2vw, 18px)" }}
            dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(para) }}
          />
          {i === 0 && afterFirst.map((c, j) => renderComponent(c, `af-${j}`))}
        </React.Fragment>
      ))}

      {/* Rest of components */}
      {rest.map((c, i) => renderComponent(c, `rest-${i}`))}
    </section>
  );
}