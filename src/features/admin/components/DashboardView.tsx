"use client";

import type { Post, Series, LocalDraft } from "@/features/admin/types";
import { S } from "@/features/admin/styles";

interface Props {
  posts: Post[];
  drafts: LocalDraft[];
  total: number;
  loading: boolean;
  search: string;
  filterSeries: string;
  series: Series[];
  onSearchChange: (v: string) => void;
  onSeriesChange: (v: string) => void;
  onEdit: (slug?: string) => void;
  onToggleActive: (slug: string, currentActive: boolean) => void;
  onNew: () => void;
  onOpenDraft: (id: string) => void;
  onDeleteDraft: (id: string) => void;
}

export function DashboardView({
  posts, drafts, total, loading, search, filterSeries, series,
  onSearchChange, onSeriesChange, onEdit, onToggleActive, onNew, onOpenDraft, onDeleteDraft,
}: Props) {
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={S.sectionTitle}>Posts</h1>
          <div style={S.muted}>{total} total</div>
        </div>
        <button onClick={onNew} style={{ ...S.btnPrimary, padding: "9px 20px", fontSize: 14 }}>
          + NEW POST
        </button>
      </div>

      {drafts.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ ...S.sectionTitle, fontSize: 14, color: "var(--slate-light)", marginBottom: 12 }}>Local Drafts ({drafts.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {drafts.map((draft) => (
              <div key={draft.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", background: "rgba(var(--teal-rgb),0.05)", border: "1px dashed rgba(var(--teal-rgb),0.2)", borderRadius: 4 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--mist)", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {draft.title}
                  </div>
                  <div style={{ fontSize: 11, fontFamily: "monospace", color: "var(--slate)" }}>
                    Last edited: {new Date(draft.updatedAt).toLocaleString()}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button onClick={() => onOpenDraft(draft.id)}
                    style={{ padding: "6px 12px", background: "rgba(var(--teal-rgb),0.1)", border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3, color: "var(--teal)", fontSize: 11, fontFamily: "monospace", cursor: "pointer" }}>
                    Continue
                  </button>
                  <button onClick={() => { if (confirm("Delete this draft permanently?")) onDeleteDraft(draft.id); }}
                    style={{ padding: "6px 12px", background: "rgba(var(--danger-rgb),0.1)", border: "1px solid rgba(var(--danger-rgb),0.2)", borderRadius: 3, color: "var(--danger)", fontSize: 11, fontFamily: "monospace", cursor: "pointer" }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <input
          type="text" placeholder="Search posts..." value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ ...S.input, flex: 1 }}
        />
        <select
          value={filterSeries} onChange={(e) => onSeriesChange(e.target.value)}
          style={{ ...S.input, cursor: "pointer", minWidth: 160 }}
        >
          <option value="">All series</option>
          {series.map((s) => (
            <option key={s.seriesSlug} value={s.seriesSlug}>{s.seriesSlug} ({s.postCount})</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--slate)", fontFamily: "monospace", fontSize: 13 }}>
          Loading...
        </div>
      ) : posts.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "var(--slate)" }}>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 18, letterSpacing: "0.12em", marginBottom: 8 }}>NO POSTS</div>
          <div style={{ fontSize: 13, fontFamily: "monospace" }}>Create your first post to get started.</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {posts.map((post) => (
            <div
              key={post.slug}
              style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", background: "var(--ink-panel)", border: "1px solid rgba(var(--teal-rgb),0.08)", borderRadius: 4, transition: "border-color 0.15s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(var(--teal-rgb),0.25)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(var(--teal-rgb),0.08)"; }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: "var(--mist)", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {post.BLOG_TITLE || post.slug}
                </div>
                <div style={{ display: "flex", gap: 12, fontSize: 11, fontFamily: "monospace", color: "var(--slate)" }}>
                  <span>{post.slug}</span>
                  {post.date && <span>· {post.date}</span>}
                  {post.seriesSlug && <span style={{ color: "var(--teal)" }}>· {post.seriesSlug}</span>}
                  {post.category && <span style={{ color: "var(--teal)" }}>· {post.category}</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
                <span style={{
                  fontSize: 10, fontFamily: "monospace", letterSpacing: "0.1em", padding: "4px 8px", borderRadius: 3,
                  background: post.active ? "rgba(var(--teal-rgb),0.12)" : "rgba(var(--danger-rgb),0.1)",
                  color: post.active ? "var(--teal)" : "var(--danger)",
                  border: `1px solid ${post.active ? "rgba(var(--teal-rgb),0.25)" : "rgba(var(--danger-rgb),0.2)"}`,
                }}>
                  {post.active ? "ACTIVE" : "INACTIVE"}
                </span>
                <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer"
                  style={{ padding: "6px 12px", background: "rgba(var(--teal-rgb),0.1)", border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3, color: "var(--slate-light)", fontSize: 11, fontFamily: "monospace", textDecoration: "none", cursor: "pointer" }}>
                  View
                </a>
                <button onClick={() => onEdit(post.slug)}
                  style={{ padding: "6px 12px", background: "rgba(var(--teal-rgb),0.1)", border: "1px solid rgba(var(--teal-rgb),0.2)", borderRadius: 3, color: "var(--teal)", fontSize: 11, fontFamily: "monospace", cursor: "pointer" }}>
                  Edit
                </button>
                <button onClick={() => onToggleActive(post.slug, post.active)}
                  style={{
                    padding: "6px 12px", borderRadius: 3, fontSize: 11, fontFamily: "monospace", cursor: "pointer",
                    background: post.active ? "rgba(var(--danger-rgb),0.08)" : "rgba(var(--teal-rgb),0.08)",
                    border: `1px solid ${post.active ? "rgba(var(--danger-rgb),0.2)" : "rgba(var(--teal-rgb),0.2)"}`,
                    color: post.active ? "var(--danger)" : "var(--teal)",
                  }}>
                  {post.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
