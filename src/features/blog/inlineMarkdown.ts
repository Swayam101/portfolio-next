/**
 * Tiny, safe inline-markdown renderer for post text.
 *
 * Supports **bold**, *italic*, `code` and [links](url). Everything else is escaped,
 * so writing about `<script>` or `a < b` renders literally instead of becoming HTML.
 */

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Only http(s), mailto, site-relative and in-page links are allowed. */
function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (/^(https?:|mailto:)/i.test(href) || href.startsWith("/") || href.startsWith("#")) return href;
  return null;
}

const CODE_CLASS =
  "font-mono bg-[var(--ink-panel)] text-[var(--teal)] px-[4px] py-[2px] rounded-[3px] text-[0.9em] border border-[rgba(var(--teal-rgb),0.2)]";
const LINK_CLASS =
  "text-[var(--teal)] underline decoration-[rgba(var(--teal-rgb),0.3)] underline-offset-4 hover:decoration-[var(--teal)] transition-colors";

export function parseInlineMarkdown(text: string): string {
  if (!text) return "";

  // 1. Pull code spans out first so their contents are never formatted.
  const codeSpans: string[] = [];
  let html = text.replace(/`([^`\n]+)`/g, (_, code: string) => {
    codeSpans.push(`<code class="${CODE_CLASS}">${escapeHtml(code)}</code>`);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  // 2. Escape everything else.
  html = escapeHtml(html);

  // 3. Links: [label](url) — the url was escaped above, so unescape &amp; for the check only.
  html = html.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (match, label: string, url: string) => {
    const href = safeHref(url.replace(/&amp;/g, "&"));
    if (!href) return label;
    const external = /^https?:/i.test(href);
    return `<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""} class="${LINK_CLASS}">${label}</a>`;
  });

  // 4. Bold, then italic (single asterisks that are not part of a bold pair).
  html = html
    .replace(/\*\*(?=\S)([^*]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*(?=\S)([^*\n]+?)\*(?![*\w])/g, "$1<em>$2</em>");

  // 5. Restore code spans.
  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codeSpans[Number(i)]);
}
