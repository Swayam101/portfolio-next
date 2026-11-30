"use client";

import { useCallback, useMemo, useState } from "react";
import type { EditorForm, RawPost, Toast, ValidationResult, View } from "@/features/admin/types";
import { SCHEMA_PROMPT, TRANSLATION_PROMPT } from "@/features/admin/constants";
import { LoginScreen } from "@/features/admin/components/LoginScreen";
import { Sidebar } from "@/features/admin/components/Sidebar";
import { Toast as ToastComp } from "@/features/admin/components/Toast";
import { DashboardView } from "@/features/admin/components/DashboardView";
import { EditorView } from "@/features/admin/components/EditorView";
import { SeriesView } from "@/features/admin/components/SeriesView";
import { EMPTY_FORM, formFromPost, formToSaveBody, useEditorForm } from "@/features/admin/hooks/useEditorForm";
import { useDrafts } from "@/features/admin/hooks/useDrafts";
import { useAdminData } from "@/features/admin/hooks/useAdminData";
import { useDebouncedValue } from "@/features/admin/hooks/useDebouncedValue";

const LANGUAGE_NAMES: Record<string, string> = { hi: "Hindi", hinglish: "Hinglish" };

export default function AdminPage() {
  const [apiKey, setApiKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [view, setView] = useState<View>("dashboard");
  const [toast, setToast] = useState<Toast | null>(null);
  const [search, setSearch] = useState("");
  const [filterSeries, setFilterSeries] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);

  const showToast = useCallback((message: string, type: Toast["type"]) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);
  const showError = useCallback((message: string) => showToast(message, "error"), [showToast]);

  const headers = useMemo(() => ({ "Content-Type": "application/json", "x-api-key": apiKey }), [apiKey]);

  const { posts, series, loading, refresh } = useAdminData({
    enabled: authenticated,
    headers,
    search: debouncedSearch,
    filterSeries,
    onError: showError,
  });
  const { drafts, saveDraft, deleteDraft } = useDrafts();
  const { form, setForm } = useEditorForm();

  // Editor session
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  /** Every edit updates the form and autosaves the local draft. */
  const updateField = useCallback(
    <K extends keyof EditorForm>(key: K, value: EditorForm[K]) => {
      const next = { ...form, [key]: value };
      setForm(next);
      if (activeDraftId) saveDraft(activeDraftId, next);
    },
    [form, setForm, activeDraftId, saveDraft]
  );

  const startEditing = (draftId: string, slug: string | null, initial: EditorForm) => {
    setActiveDraftId(draftId);
    setEditingSlug(slug);
    setForm(initial);
    setValidationResult(null);
    setView("editor");
  };

  const openEditor = async (slug?: string) => {
    if (!slug) return startEditing(`draft-${Date.now()}`, null, EMPTY_FORM);
    try {
      const res = await fetch(`/api/blog/raw/${slug}`, { headers });
      if (!res.ok) throw new Error("Failed to fetch post");
      const post: RawPost = await res.json();
      startEditing(`draft-${slug}`, slug, formFromPost(post));
    } catch {
      showError("Failed to load post");
    }
  };

  const openDraft = (draftId: string) => {
    const draft = drafts.find((d) => d.id === draftId);
    if (!draft) return;
    startEditing(draft.id, draft.slug || null, { ...EMPTY_FORM, ...draft });
  };

  const handleDeleteDraft = (draftId: string) => {
    deleteDraft(draftId);
    if (activeDraftId === draftId) setView("dashboard");
  };

  const handleValidate = async (yamlToValidate: string) => {
    setValidating(true);
    setValidationResult(null);
    try {
      const res = await fetch("/api/blog/validate", {
        method: "POST",
        headers,
        body: JSON.stringify({ yaml: yamlToValidate }),
      });
      const data = await res.json();
      setValidationResult(data);
      if (data.valid) showToast("YAML is valid", "success");
    } catch {
      setValidationResult({ valid: false, error: "Validation request failed" });
    } finally {
      setValidating(false);
    }
  };

  const handleSave = async () => {
    if (!form.slug.trim()) return showError("Slug is required");
    setSaving(true);
    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers,
        body: JSON.stringify(formToSaveBody(form, editingSlug)),
      });
      const data = await res.json();
      if (!res.ok) return showError(data.error || "Failed to save");
      showToast(editingSlug ? "Post updated successfully" : "Post created successfully", "success");
      setEditingSlug(data.slug);
      refresh();
    } catch {
      showError("Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (slug: string, currentActive: boolean) => {
    const newActive = !currentActive;
    const action = newActive ? "activate" : "deactivate";
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${slug}"?`)) return;
    try {
      const res = await fetch(`/api/blog/${slug}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ active: newActive }),
      });
      if (!res.ok) throw new Error("Failed to toggle");
      showToast(newActive ? "Post activated" : "Post deactivated", "success");
      refresh();
    } catch {
      showError(`Failed to ${action} post`);
    }
  };

  const uploadImage = async (file: File) => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/blog/upload", { method: "POST", headers: { "x-api-key": apiKey }, body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
    return data.url as string;
  };

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text);
    showToast(message, "success");
  };

  const handleCopyTranslationPrompt = (lang: string) => {
    const languageName = LANGUAGE_NAMES[lang] || lang;
    const prompt = TRANSLATION_PROMPT.replace("{LANGUAGE}", languageName);
    copyToClipboard(`${prompt}\n\n---\n\nSOURCE YAML:\n\n${form.yaml}`, `Translation prompt for ${languageName} copied`);
  };

  const handleCopyGeneratePrompt = () =>
    copyToClipboard(`${SCHEMA_PROMPT}\n\n---\n\nBLOG CONTENT:\n\n${form.rawContent}`, "Prompt + content copied to clipboard");

  if (!authenticated) {
    return (
      <LoginScreen
        onLogin={async (key) => {
          try {
            const res = await fetch("/api/blog/series", { headers: { "x-api-key": key } });
            if (res.status === 401) return "Wrong API key.";
            if (res.status === 503) return "The blog API is not configured on the server (BLOG_API_KEY).";
            if (!res.ok) return `Server error (${res.status}). Try again.`;
          } catch {
            return "Could not reach the server.";
          }
          setApiKey(key);
          setAuthenticated(true);
          return null;
        }}
      />
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--ink-deep)",
        color: "var(--mist)",
        fontFamily: "'SN Pro', sans-serif",
        display: "flex",
      }}
    >
      {toast && <ToastComp toast={toast} />}
      <Sidebar
        view={view}
        onNavigate={(v) => (v === "editor" && !editingSlug ? openEditor() : setView(v))}
        onLogout={() => setAuthenticated(false)}
      />

      <main style={{ flex: 1, padding: "28px 36px", overflowY: "auto" }}>
        {view === "dashboard" && (
          <DashboardView
            posts={posts}
            drafts={drafts}
            total={posts.length}
            loading={loading}
            search={search}
            filterSeries={filterSeries}
            series={series}
            onSearchChange={setSearch}
            onSeriesChange={setFilterSeries}
            onEdit={openEditor}
            onOpenDraft={openDraft}
            onDeleteDraft={handleDeleteDraft}
            onToggleActive={handleToggleActive}
            onNew={() => openEditor()}
          />
        )}
        {view === "editor" && (
          <EditorView
            editingSlug={editingSlug}
            form={form}
            onFieldChange={updateField}
            validationResult={validationResult}
            saving={saving}
            validating={validating}
            onValidate={handleValidate}
            onSave={handleSave}
            onBack={() => setView("dashboard")}
            onCopyTranslationPrompt={handleCopyTranslationPrompt}
            onCopyGeneratePrompt={handleCopyGeneratePrompt}
            onUploadImage={uploadImage}
          />
        )}
        {view === "series" && <SeriesView series={series} onRefresh={refresh} onEditPost={openEditor} />}
      </main>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        input:focus, textarea:focus, select:focus { border-color: var(--teal) !important; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(var(--teal-rgb),0.2); border-radius: 3px; }
      `}</style>
    </div>
  );
}
