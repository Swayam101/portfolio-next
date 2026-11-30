"use client";

import { useState } from "react";

interface Props {
  /** Resolves to an error message, or null when the key was accepted. */
  onLogin: (apiKey: string) => Promise<string | null>;
}

export function LoginScreen({ onLogin }: Props) {
  const [key, setKey] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!key.trim() || checking) return;
    setChecking(true);
    setError(await onLogin(key.trim()));
    setChecking(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--ink-deep)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'SN Pro', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 380,
          padding: "2.5rem 2rem",
          background: "var(--ink)",
          border: "1px solid rgba(var(--teal-rgb),0.2)",
          borderRadius: 8,
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.8rem" }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "1.6rem",
              letterSpacing: "0.14em",
              color: "var(--teal)",
              marginBottom: 6,
            }}
          >
            ADMIN
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--slate-muted)",
              fontFamily: "monospace",
              letterSpacing: "0.08em",
            }}
          >
            Blog Management Panel
          </div>
        </div>

        <label
          style={{
            display: "block",
            fontSize: 10,
            fontFamily: "monospace",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--slate-light)",
            marginBottom: 8,
          }}
        >
          API Key
        </label>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Enter your API key"
          style={{
            width: "100%",
            padding: "10px 14px",
            background: "var(--ink-deep)",
            border: "1px solid rgba(var(--teal-rgb),0.25)",
            borderRadius: 4,
            color: "var(--mist)",
            fontSize: 14,
            fontFamily: "monospace",
            outline: "none",
            marginBottom: 16,
            boxSizing: "border-box",
          }}
        />
        <button
          onClick={submit}
          disabled={checking}
          style={{
            width: "100%",
            padding: "11px 0",
            background: "var(--teal)",
            border: "none",
            borderRadius: 4,
            color: "var(--ink-deep)",
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 15,
            letterSpacing: "0.16em",
            cursor: "pointer",
            transition: "background 0.2s",
          }}
        >
          {checking ? "CHECKING…" : "ENTER"}
        </button>
        {error && (
          <p role="alert" style={{ margin: "12px 0 0", color: "var(--danger)", fontFamily: "monospace", fontSize: 12 }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
