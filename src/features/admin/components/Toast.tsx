"use client";

import type { Toast } from "@/features/admin/types";

interface Props {
  toast: Toast;
}

export function Toast({ toast }: Props) {
  return (
    <div
      style={{
        position: "fixed",
        top: 20,
        right: 20,
        zIndex: 1000,
        padding: "12px 20px",
        borderRadius: 6,
        background: toast.type === "success" ? "var(--success-bg)" : "var(--danger-bg)",
        border: `1px solid ${toast.type === "success" ? "var(--teal)" : "var(--danger)"}`,
        color: toast.type === "success" ? "var(--teal)" : "var(--danger)",
        fontFamily: "monospace",
        fontSize: 13,
        animation: "fadeIn 0.2s ease",
      }}
    >
      {toast.message}
    </div>
  );
}
