"use client";

import { useMemo, useRef, type ReactNode } from "react";

const KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "async",
  "await",
  "try",
  "catch",
  "finally",
  "throw",
  "new",
  "typeof",
  "instanceof",
  "in",
  "of",
  "class",
  "extends",
  "import",
  "export",
  "from",
  "default",
  "type",
  "interface",
  "enum",
  "as",
  "implements",
  "readonly",
  "string",
  "number",
  "boolean",
  "void",
  "never",
  "unknown",
  "any",
  "null",
  "undefined",
  "true",
  "false",
]);

const TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`\\])*`|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*\()|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

function highlightLine(line: string, lineIdx: number): ReactNode[] {
  if (!line) return [" "];
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${lineIdx}-${match.index}`;

    if (token.startsWith("//") || token.startsWith("/*")) {
      nodes.push(
        <b key={key} className="comment">
          {token}
        </b>
      );
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith("`")) {
      nodes.push(
        <b key={key} className="string">
          {token}
        </b>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <b key={key} className="number">
          {token}
        </b>
      );
    } else if (KEYWORDS.has(token)) {
      nodes.push(
        <b key={key} className="keyword">
          {token}
        </b>
      );
    } else {
      // Check if followed by "(" for function call/declaration
      const nextChar = line.slice(match.index + token.length).trimStart()[0];
      if (nextChar === "(") {
        nodes.push(
          <b key={key} className="function">
            {token}
          </b>
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

export default function CodeEditor({
  value,
  onChange,
  onRun,
  ariaLabel = "Code editor",
  minHeight = 220,
}: {
  value: string;
  onChange: (next: string) => void;
  onRun?: () => void;
  ariaLabel?: string;
  minHeight?: number;
}) {
  const preRef = useRef<HTMLPreElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = useMemo(() => value.split("\n"), [value]);

  const syncScroll = () => {
    if (!textareaRef.current || !preRef.current) return;
    preRef.current.scrollTop = textareaRef.current.scrollTop;
    preRef.current.scrollLeft = textareaRef.current.scrollLeft;
  };

  return (
    <div className="editor-wrap" style={{ minHeight }}>
      <div className="editor-gutter" aria-hidden="true">
        {lines.map((_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div className="editor-stage">
        <pre ref={preRef} className="editor-highlight" aria-hidden="true">
          <code>
            {lines.map((line, i) => (
              <span key={i} className="editor-line">
                {highlightLine(line, i)}
              </span>
            ))}
          </code>
        </pre>
        <textarea
          ref={textareaRef}
          aria-label={ariaLabel}
          className="editor-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && onRun) {
              e.preventDefault();
              onRun();
            } else if (e.key === "Tab") {
              e.preventDefault();
              const el = e.currentTarget;
              const start = el.selectionStart;
              const end = el.selectionEnd;
              const next = value.slice(0, start) + "  " + value.slice(end);
              onChange(next);
              requestAnimationFrame(() => {
                el.selectionStart = el.selectionEnd = start + 2;
              });
            }
          }}
        />
      </div>
    </div>
  );
}
