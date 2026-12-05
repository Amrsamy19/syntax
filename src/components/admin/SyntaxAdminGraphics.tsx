"use client";

import React, { useEffect, useState } from "react";

export function SyntaxAdminLogo() {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        fontFamily: '"Inter", sans-serif',
        color: "var(--theme-text)",
      }}
    >
      <span
        style={{
          display: "grid",
          placeItems: "center",
          width: "34px",
          height: "34px",
          borderRadius: "10px",
          background: "var(--theme-elevation-800)",
          color: "var(--theme-elevation-0)",
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "-0.06em",
        }}
      >
        &lt;/&gt;
      </span>
      <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.03em" }}>
        syntax
      </span>
      <span
        style={{
          padding: "2px 8px",
          borderRadius: "6px",
          background: "#3977E9",
          color: "#FFFFFF",
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: "11px",
          fontWeight: 700,
        }}
      >
        ADMIN
      </span>
    </div>
  );
}

export function SyntaxAdminIcon() {
  return (
    <span
      style={{
        display: "grid",
        placeItems: "center",
        width: "28px",
        height: "28px",
        borderRadius: "8px",
        background: "var(--theme-elevation-800)",
        color: "var(--theme-elevation-0)",
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: "11px",
        fontWeight: 700,
        letterSpacing: "-0.06em",
      }}
    >
      &lt;/&gt;
    </span>
  );
}

export function SyntaxAdminThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = localStorage.getItem("syntax-theme");
    const current =
      saved === "dark" || saved === "light"
        ? saved
        : document.documentElement.dataset.theme === "dark" ||
            window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setTheme(current);
    document.documentElement.dataset.theme = current;
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("syntax-theme", next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      style={{
        minWidth: "36px",
        height: "36px",
        padding: "0 10px",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        borderRadius: "10px",
        border: "1px solid var(--theme-border-color)",
        background: "var(--theme-input-bg)",
        color: "var(--theme-text)",
        fontFamily: '"Inter", sans-serif',
        fontSize: "12px",
        fontWeight: 500,
        cursor: "pointer",
      }}
    >
      <span>{theme === "dark" ? "☀" : "☾"}</span>
      <span>{theme === "dark" ? "Light" : "Dark"}</span>
    </button>
  );
}
