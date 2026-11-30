"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackLanguageSelect } from "@/features/analytics/track";
import { useReadDepth } from "@/features/analytics/useReadDepth";
import type { BlogLanguage, BlogPost, BlogPostWithSlug, BlogSeriesGroup } from "@/features/blog/types";

import { BlogMasthead } from "./BlogMasthead";
import { BlogHero } from "./BlogHero";
import { BlogBylineBar } from "./BlogBylineBar";
import { BlogSeriesNav } from "./BlogSeriesNav";
import { BlogSection, isPublishable } from "./BlogSection";
import { BlogSidebar } from "./BlogSidebar";
import { BlogCloser, BlogFooter } from "./BlogCloser";
import { LanguageModal } from "./LanguageModal";
import { HeaderLangSwitcher } from "./HeaderLangSwitcher";

interface Props {
  post: BlogPostWithSlug;
  series?: BlogSeriesGroup | null;
}

/** Reader's language choice, remembered across posts. */
const LANG_KEY = "blog-reading-language";
const HTML_LANG: Record<BlogLanguage, string> = { en: "en", hi: "hi", hinglish: "en-IN" };

const readStoredLang = (): BlogLanguage | null => {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === "en" || v === "hi" || v === "hinglish" ? v : null;
  } catch {
    return null;
  }
};

/** Figure number of each section's first published image — figures run across the whole post. */
function firstFigures(post: BlogPost) {
  let count = 0;
  return post.SECTIONS.map(({ SECTION }) => {
    const first = count + 1;
    count += SECTION.COMPONENTS.filter((c) => c.type === "IMAGE" && isPublishable(c)).length;
    return first;
  });
}

export function BlogPage({ post, series }: Props) {
  const [lang, setLang] = useState<BlogLanguage>("en");
  const [modalOpen, setModalOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  useReadDepth(articleRef, post.slug);

  const hasHindi = !!post.parsedHindi;
  const hasHinglish = !!post.parsedHinglish;
  const hasTranslations = hasHindi || hasHinglish;

  // Apply the remembered language, or ask once (after first paint) if the reader hasn't chosen yet.
  useEffect(() => {
    if (!hasTranslations) return;
    const stored = readStoredLang();
    const available = stored === "en" || (stored === "hi" && hasHindi) || (stored === "hinglish" && hasHinglish);
    const t = setTimeout(() => (stored && available ? setLang(stored) : setModalOpen(true)), stored ? 0 : 320);
    return () => clearTimeout(t);
  }, [hasTranslations, hasHindi, hasHinglish]);

  const handleLangSelect = useCallback((selected: BlogLanguage) => {
    setLang(selected);
    trackLanguageSelect(post.slug, selected);
    try {
      localStorage.setItem(LANG_KEY, selected);
    } catch {
      /* storage unavailable — choice lasts for this page only */
    }
  }, [post.slug]);
  const handleOpenModal = useCallback(() => setModalOpen(true), []);
  const handleCloseModal = useCallback(() => setModalOpen(false), []);

  const currentData: BlogPost =
    (lang === "hi" && post.parsedHindi) || (lang === "hinglish" && post.parsedHinglish) || post;
  const figures = useMemo(() => firstFigures(currentData), [currentData]);

  return (
    <div
      lang={HTML_LANG[lang]}
      className="min-h-screen"
      style={{
        background: "var(--paper)",
        color: "var(--ink)",
        fontFamily: "'Source Serif 4', Georgia, serif",
        fontSize: "18px",
        lineHeight: 1.8,
        WebkitFontSmoothing: "antialiased",
      }}
    >
      <BlogMasthead
        tags={post.tags}
        actions={
          hasTranslations ? (
            <HeaderLangSwitcher
              current={lang}
              hasHindi={hasHindi}
              hasHinglish={hasHinglish}
              onSelect={handleLangSelect}
              onOpenModal={handleOpenModal}
            />
          ) : undefined
        }
      />

      <BlogHero kicker={currentData.KICKER} title={currentData.BLOG_TITLE} subtitle={currentData.SUBTITLE} />

      <BlogBylineBar readTime={post.readTime} tags={post.tags} date={post.date} category={post.category} />

      {series && <BlogSeriesNav currentSlug={post.slug} series={series} />}

      <BlogSidebar toc={currentData.SIDEBAR_TOC} mobileOnly />

      <div className="max-w-[1100px] mx-auto px-5 sm:px-8 lg:px-10 flex items-start gap-0">
        <main ref={articleRef} className="flex-1 min-w-0 pb-16 pt-10 lg:pr-14 lg:border-r lg:border-[var(--rule)]">
          {currentData.SECTIONS.map((section, i) => (
            <BlogSection key={`${lang}-${i}`} section={section} sectionIndex={i} firstFigure={figures[i]} />
          ))}
        </main>

        <BlogSidebar toc={currentData.SIDEBAR_TOC} desktopOnly />
      </div>

      <BlogCloser quote={currentData.CLOSING_QUOTE} />

      <BlogFooter tags={post.tags} title={currentData.BLOG_TITLE} date={post.date} />

      {hasTranslations && (
        <LanguageModal
          open={modalOpen}
          current={lang}
          hasHindi={hasHindi}
          hasHinglish={hasHinglish}
          onSelect={handleLangSelect}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
