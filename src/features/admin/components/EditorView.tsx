"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import { BLOG_CATEGORIES } from "@/features/blog/types";
import type { EditorForm, ValidationResult } from "@/features/admin/types";
import { S } from "@/features/admin/styles";
import { YamlPreview } from "./YamlPreview";
import { QuickInsertToolbar } from "./QuickInsertToolbar";
import { ImageManager, extractImages } from "./ImageManager";
import type { BlogLanguage } from "@/features/blog/types";

interface Props {
  editingSlug: string | null;
  form: EditorForm;
  onFieldChange: <K extends keyof EditorForm>(key: K, value: EditorForm[K]) => void;
  validationResult: ValidationResult | null;
  saving: boolean;
  validating: boolean;
  onValidate: (yaml: string) => void;
  onSave: () => void;
  onBack: () => void;
  onCopyTranslationPrompt?: (lang: string) => void;
  onCopyGeneratePrompt?: () => void;
  onUploadImage: (file: File) => Promise<string>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={S.label}>{label}</label>
      {children}
    </div>
  );
}

export function EditorView({
  editingSlug, form, onFieldChange,
  validationResult, saving, validating,
  onValidate, onSave, onBack, onCopyTranslationPrompt, onCopyGeneratePrompt, onUploadImage,
}: Props) {
  const {
    rawContent, yaml, yamlHindi, yamlHinglish, slug: newSlug, seriesSlug, seriesDescription, active,
    tags: metaTags, readTime: metaReadTime, date: metaDate, category: metaCategory,
    seoTitle: metaSeoTitle, seoDescription: metaSeoDescription, ogImage: metaOgImage,
  } = form;
  const setter = (key: Exclude<keyof EditorForm, "active">) => (value: string) => onFieldChange(key, value);
  const onRawContentChange = setter("rawContent");
  const onYamlChange = setter("yaml");
  const onYamlHindiChange = setter("yamlHindi");
  const onYamlHinglishChange = setter("yamlHinglish");
  const onSlugChange = setter("slug");
  const onSeriesSlugChange = setter("seriesSlug");
  const onSeriesDescChange = setter("seriesDescription");
  const onMetaTagsChange = setter("tags");
  const onMetaReadTimeChange = setter("readTime");
  const onMetaDateChange = setter("date");
  const onMetaCategoryChange = setter("category");
  const onMetaSeoTitleChange = setter("seoTitle");
  const onMetaSeoDescriptionChange = setter("seoDescription");
  const onMetaOgImageChange = setter("ogImage");
  const [step, setStep] = useState<"write" | "en" | "translations" | "publish">("write");
  const [yamlTab, setYamlTab] = useState<BlogLanguage>("en");
  const [showImages, setShowImages] = useState(false);
  const [splitRatio, setSplitRatio] = useState(50);
  const [showPreview, setShowPreview] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const imageCount = useMemo(() => extractImages(yaml).length, [yaml]);

  const currentYaml = yamlTab === "hi" ? yamlHindi : yamlTab === "hinglish" ? yamlHinglish : yaml;
  const currentOnChange = yamlTab === "hi" ? onYamlHindiChange : yamlTab === "hinglish" ? onYamlHinglishChange : onYamlChange;

  const handleInsert = useCallback((text: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      currentOnChange(currentYaml + text);
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const before = currentYaml.substring(0, start);
    const after = currentYaml.substring(end);
    const newYaml = before + text + after;
    currentOnChange(newYaml);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + text.length;
      ta.selectionStart = pos;
      ta.selectionEnd = pos;
    });
  }, [currentYaml, currentOnChange]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;
      const newYaml = val.substring(0, start) + "  " + val.substring(end);
      currentOnChange(newYaml);
      requestAnimationFrame(() => { ta.selectionStart = start + 2; ta.selectionEnd = start + 2; });
    }
  };

  const startDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = (e.target as HTMLElement).closest("[data-split]") as HTMLElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const onMove = (me: MouseEvent) => {
      const pct = ((me.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.min(80, Math.max(20, pct)));
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  return (
    <>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ ...S.btn, padding: "6px 12px", fontSize: 12 }}>← Back</button>
          <h1 style={S.sectionTitle}>{editingSlug ? `Edit: ${editingSlug}` : "New Post"}</h1>
          {editingSlug && (
            <span style={{
              fontSize: 10, fontFamily: "monospace", letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 3,
              background: active ? "rgba(var(--teal-rgb),0.12)" : "rgba(var(--danger-rgb),0.1)",
              color: active ? "var(--teal)" : "var(--danger)",
              border: `1px solid ${active ? "rgba(var(--teal-rgb),0.25)" : "rgba(var(--danger-rgb),0.2)"}`,
            }}>
              {active ? "ACTIVE" : "INACTIVE"}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onValidate(currentYaml)} disabled={validating} style={{ ...S.btn, opacity: validating ? 0.5 : 1 }}>
            {validating ? "VALIDATING..." : "VALIDATE"}
          </button>
          <button onClick={onSave} disabled={saving} style={{ ...S.btnPrimary, opacity: saving ? 0.5 : 1 }}>
            {saving ? "SAVING..." : editingSlug ? "UPDATE" : active ? "PUBLISH" : "SAVE HIDDEN"}
          </button>
        </div>
      </div>

      {/* Validation result */}
      {validationResult && (
        <div style={{
          padding: "10px 14px", borderRadius: 4, marginBottom: 12, fontSize: 12, fontFamily: "monospace",
          background: validationResult.valid ? "var(--valid-bg)" : "var(--invalid-bg)",
          border: `1px solid ${validationResult.valid ? "rgba(var(--teal-rgb),0.3)" : "rgba(var(--danger-rgb),0.3)"}`,
          color: validationResult.valid ? "var(--teal)" : "var(--danger)",
        }}>
          {validationResult.valid ? "YAML is valid" : (
            <span>{validationResult.error}{validationResult.details && <span style={{ opacity: 0.7 }}> — {validationResult.details}</span>}</span>
          )}
          {validationResult.valid && validationResult.warnings && validationResult.warnings.length > 0 && (
            <ul style={{ margin: "8px 0 0", paddingLeft: 18, color: "var(--gold)" }}>
              {validationResult.warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          )}
        </div>
      )}

      {/* Steps */}
      <div style={{ display: "flex", gap: 0, marginBottom: 12, borderBottom: "1px solid rgba(var(--teal-rgb),0.12)" }}>
        {(["write", "en", "translations", "publish"] as const).map((s, i) => (
          <button key={s} onClick={() => {
            setStep(s);
            if (s === "en") setYamlTab("en");
            if (s === "translations" && yamlTab === "en") setYamlTab("hi");
          }} style={{
            padding: "8px 18px", background: "none", border: "none",
            borderBottom: step === s ? "2px solid var(--teal)" : "2px solid transparent",
            color: step === s ? "var(--teal)" : "var(--slate)", fontFamily: "monospace", fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", cursor: "pointer",
          }}>
            {i + 1}. {s === "write" ? "Write" : s === "en" ? "English" : s === "translations" ? "Translations" : "Publish"}
          </button>
        ))}
        {(step === "en" || step === "translations") && (
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            {step === "en" && (
              <button
                onClick={() => setShowImages(!showImages)}
                style={{
                  padding: "4px 10px", background: showImages ? "rgba(var(--teal-rgb),0.15)" : "transparent",
                  border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3,
                  color: showImages ? "var(--teal)" : "var(--slate)", fontSize: 10, fontFamily: "monospace", letterSpacing: "0.1em", cursor: "pointer",
                }}
              >
                {showImages ? "Hide Images" : `Images${imageCount > 0 ? ` (${imageCount})` : ""}`}
              </button>
            )}
            <button
              onClick={() => setShowPreview(!showPreview)}
              style={{
                padding: "4px 10px", background: showPreview ? "rgba(var(--teal-rgb),0.15)" : "transparent",
                border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3,
                color: showPreview ? "var(--teal)" : "var(--slate)", fontSize: 10, fontFamily: "monospace", letterSpacing: "0.1em", cursor: "pointer",
              }}
            >
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>
          </div>
        )}
      </div>

      {step === "write" && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 200px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: "var(--slate-light)" }}>Paste your raw content, thoughts, or outline here. Then generate the prompt to send to an LLM.</div>
            {onCopyGeneratePrompt && (
              <button onClick={onCopyGeneratePrompt} style={{ ...S.btnPrimary, padding: "6px 12px", fontSize: 11 }}>
                COPY PROMPT + CONTENT
              </button>
            )}
          </div>
          <textarea
            value={rawContent}
            onChange={(e) => onRawContentChange(e.target.value)}
            placeholder="Type or paste raw content here..."
            style={{
              flex: 1, padding: "16px", background: "var(--ink-input)", border: "1px solid rgba(var(--teal-rgb),0.12)",
              borderRadius: 4, color: "var(--mist)", fontSize: 14, fontFamily: "'SN Pro', sans-serif", lineHeight: 1.7, resize: "none", outline: "none"
            }}
          />
        </div>
      )}

      {/* Settings tab (Publish Step) */}
      {step === "publish" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <Field label="Slug *">
            <input type="text" value={newSlug} onChange={(e) => onSlugChange(e.target.value)} placeholder="my-new-post" style={S.input} />
            <div style={{ fontSize: 10, fontFamily: "monospace", color: "var(--slate)", marginTop: 4 }}>Lowercase, numbers, hyphens only</div>
          </Field>
          <Field label="Visibility">
            <label style={{ ...S.input, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input type="checkbox" checked={active} onChange={(e) => onFieldChange("active", e.target.checked)} />
              {active ? "Visible on the site" : "Hidden (only in admin)"}
            </label>
          </Field>
          <Field label="Series Slug">
            <input type="text" value={seriesSlug} onChange={(e) => onSeriesSlugChange(e.target.value)} placeholder="optional-series-name" style={S.input} />
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="Series Description">
              <input type="text" value={seriesDescription} onChange={(e) => onSeriesDescChange(e.target.value)} placeholder="Description shown on blog index for this series" style={S.input} />
            </Field>
          </div>

          <div style={{ gridColumn: "1 / -1", marginTop: 12 }}>
            <div style={{ fontSize: 10, fontFamily: "monospace", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--teal)", marginBottom: 12, paddingBottom: 6, borderBottom: "1px solid rgba(var(--teal-rgb),0.15)" }}>
              Post Metadata
            </div>
          </div>

          <Field label="Category">
            <select value={metaCategory} onChange={(e) => onMetaCategoryChange(e.target.value)} style={{ ...S.input, cursor: "pointer" }}>
              <option value="">No category</option>
              {BLOG_CATEGORIES.map((cat) => (<option key={cat.slug} value={cat.slug}>{cat.label}</option>))}
            </select>
          </Field>
          <Field label="Tags">
            <input type="text" value={metaTags} onChange={(e) => onMetaTagsChange(e.target.value)} placeholder="Dev · Career · Architecture" style={S.input} />
          </Field>
          <Field label="Read Time">
            <input type="text" value={metaReadTime} onChange={(e) => onMetaReadTimeChange(e.target.value)} placeholder="8 min read" style={S.input} />
          </Field>
          <Field label="Date">
            <input type="text" value={metaDate} onChange={(e) => onMetaDateChange(e.target.value)} placeholder="June 2025" style={S.input} />
          </Field>
          <Field label="SEO Title">
            <input type="text" value={metaSeoTitle} onChange={(e) => onMetaSeoTitleChange(e.target.value)} placeholder="< 60 chars for search engines" style={S.input} />
          </Field>
          <Field label="SEO Description">
            <input type="text" value={metaSeoDescription} onChange={(e) => onMetaSeoDescriptionChange(e.target.value)} placeholder="< 160 chars for search snippets" style={S.input} />
          </Field>
          <div style={{ gridColumn: "1 / -1" }}>
            <Field label="OG Image URL">
              <input type="text" value={metaOgImage} onChange={(e) => onMetaOgImageChange(e.target.value)} placeholder="https://… .png or .jpg (WebP falls back to the generated card)" style={S.input} />
            </Field>
          </div>
        </div>
      )}

      {/* YAML tab — split pane */}
      {(step === "en" || step === "translations") && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 230px)" }}>
          {step === "en" && showImages && (
            <div style={{ padding: "12px", background: "var(--ink-input)", border: "1px solid rgba(var(--teal-rgb),0.12)", marginBottom: 12, borderRadius: 4 }}>
              <ImageManager yaml={yaml} onYamlChange={onYamlChange} onUpload={onUploadImage} />
            </div>
          )}

          {/* Quick insert toolbar */}
          <div style={{ padding: "8px 12px", background: "var(--ink-panel)", border: "1px solid rgba(var(--teal-rgb),0.1)", borderRadius: "4px 4px 0 0", marginBottom: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <QuickInsertToolbar onInsert={handleInsert} />
              {(yamlTab === "hi" || yamlTab === "hinglish") && onCopyTranslationPrompt && (
                <button
                  onClick={() => onCopyTranslationPrompt(yamlTab)}
                  style={{ ...S.btn, padding: "4px 8px", fontSize: 10, background: "rgba(var(--teal-rgb),0.1)", color: "var(--teal-light)", borderColor: "rgba(var(--teal-rgb),0.2)" }}
                >
                  COPY PROMPT
                </button>
              )}
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {step === "translations" && (["hi", "hinglish"] as const).map((l) => (
                <button key={l} onClick={() => setYamlTab(l)} style={{ padding: "4px 8px", background: yamlTab === l ? "rgba(var(--teal-rgb),0.2)" : "transparent", color: yamlTab === l ? "var(--teal)" : "var(--slate)", border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3, fontSize: 10, fontFamily: "monospace", textTransform: "uppercase", cursor: "pointer" }}>
                  {l === "hi" ? "HI" : "HINGLISH"}
                </button>
              ))}
            </div>
          </div>

          {/* Split pane */}
          <div data-split style={{ display: "flex", flex: 1, border: "1px solid rgba(var(--teal-rgb),0.12)", borderTop: "none", borderRadius: "0 0 4px 4px", overflow: "hidden" }}>
            {/* Editor */}
            <div style={{ width: showPreview ? `${splitRatio}%` : "100%", display: "flex", flexDirection: "column", position: "relative" }}>
              <textarea
                ref={textareaRef}
                value={currentYaml}
                onChange={(e) => currentOnChange(e.target.value)}
                spellCheck={false}
                style={{
                  flex: 1, padding: "14px 16px", background: "var(--ink-input)", border: "none",
                  color: "var(--mist)", fontSize: 13, fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', monospace", lineHeight: 1.7, resize: "none", outline: "none", tabSize: 2,
                }}
                onKeyDown={handleKeyDown}
              />
              {/* Line count */}
              <div style={{ position: "absolute", bottom: 8, right: 12, fontFamily: "monospace", fontSize: 10, color: "var(--slate)" }}>
                {currentYaml.split("\n").length} lines · {currentYaml.length} chars
              </div>
            </div>

            {/* Drag handle */}
            {showPreview && (
              <div
                onMouseDown={startDrag}
                style={{ width: 5, background: "var(--ink-panel)", cursor: "col-resize", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <div style={{ width: 1, height: 24, background: "rgba(var(--teal-rgb),0.3)", borderRadius: 1 }} />
              </div>
            )}

            {/* Preview */}
            {showPreview && (
              <div style={{ flex: 1, background: "var(--paper)", overflowY: "auto" }}>
                <YamlPreview yaml={currentYaml} />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
