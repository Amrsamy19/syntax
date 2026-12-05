import type { Language } from "@/data/docsData";

const GRADIENTS: Partial<Record<Language, [string, string]>> = {
  js: ["#f7b733", "#fc4a1a"],
  ts: ["#4e8df5", "#1d4ed8"],
  py: ["#34d399", "#059669"],
  react: ["#38bdf8", "#0284c7"],
  next: ["#4b5563", "#111827"],
  tw: ["#2dd4bf", "#0f766e"],
  html: ["#fb923c", "#ea580c"],
  go: ["#22d3ee", "#0891b2"],
  rs: ["#f97316", "#c2410c"],
  sql: ["#818cf8", "#4338ca"],
};

const KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "elif",
  "for",
  "while",
  "in",
  "of",
  "async",
  "await",
  "try",
  "catch",
  "except",
  "finally",
  "import",
  "from",
  "export",
  "default",
  "interface",
  "type",
  "class",
  "def",
  "yield",
  "True",
  "False",
  "None",
  "true",
  "false",
  "null",
  "undefined",
  "print",
]);

function tokenizeLine(line: string): { text: string; color: string }[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith("//") || trimmed.startsWith("#")) {
    return [{ text: line, color: "#7f8794" }];
  }

  const tokens: { text: string; color: string }[] = [];
  const regex = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|\s+|.)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    const part = match[0];
    let color = "#e5e7eb";
    if (part.startsWith('"') || part.startsWith("'") || part.startsWith("`")) {
      color = "#f6c177";
    } else if (/^\d/.test(part)) {
      color = "#9ccfd8";
    } else if (KEYWORDS.has(part)) {
      color = "#c4a7e7";
    }
    tokens.push({ text: part, color });
  }
  return tokens;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Renders a CodeSnap-style high-DPI PNG image of a code snippet and downloads it.
 */
export function exportCodeSnap({
  code,
  filename,
  language,
}: {
  code: string;
  filename: string;
  language: Language;
}) {
  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const dpr = 2;
  const fontSize = 15;
  const lineHeight = 25;
  const font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) return;
  mCtx.font = font;

  const maxLineWidth = Math.max(
    340,
    ...lines.map((l) => mCtx.measureText(l).width)
  );
  const gutterWidth = 42;
  const cardPadX = 24;
  const cardWidth = Math.min(920, Math.ceil(gutterWidth + maxLineWidth + cardPadX * 2));
  const titleBarHeight = 44;
  const codePadY = 20;
  const footerHeight = 28;
  const cardHeight = titleBarHeight + codePadY * 2 + lines.length * lineHeight + footerHeight;

  const outerPad = 48;
  const totalWidth = cardWidth + outerPad * 2;
  const totalHeight = cardHeight + outerPad * 2;

  const canvas = document.createElement("canvas");
  canvas.width = totalWidth * dpr;
  canvas.height = totalHeight * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(dpr, dpr);

  // Outer gradient backdrop
  const [c1, c2] = GRADIENTS[language] ?? ["#4e8df5", "#1d4ed8"];
  const grad = ctx.createLinearGradient(0, 0, totalWidth, totalHeight);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  // Card shadow + background
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.36)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, outerPad, outerPad, cardWidth, cardHeight, 14);
  ctx.fillStyle = "#181a1f";
  ctx.fill();
  ctx.restore();

  // Subtle card border
  drawRoundedRect(ctx, outerPad, outerPad, cardWidth, cardHeight, 14);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // macOS window controls
  const dotY = outerPad + 22;
  const dotColors = ["#ff5f56", "#ffbd2e", "#27c93f"];
  dotColors.forEach((color, idx) => {
    ctx.beginPath();
    ctx.arc(outerPad + 22 + idx * 20, dotY, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  // Filename in titlebar
  ctx.font = '600 13px "Inter", system-ui, sans-serif';
  ctx.fillStyle = "#9ca3af";
  ctx.textAlign = "center";
  ctx.fillText(filename, outerPad + cardWidth / 2, dotY + 4);

  // Code lines
  ctx.font = font;
  ctx.textAlign = "left";
  const startY = outerPad + titleBarHeight + codePadY + 14;

  lines.forEach((line, i) => {
    const y = startY + i * lineHeight;
    ctx.fillStyle = "#4b5563";
    ctx.fillText(String(i + 1).padStart(2, " "), outerPad + cardPadX, y);

    let x = outerPad + cardPadX + gutterWidth;
    for (const tok of tokenizeLine(line)) {
      ctx.fillStyle = tok.color;
      ctx.fillText(tok.text, x, y);
      x += ctx.measureText(tok.text).width;
    }
  });

  // Watermark
  ctx.font = '600 12px "Inter", system-ui, sans-serif';
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.textAlign = "right";
  ctx.fillText("syntax", outerPad + cardWidth - 18, outerPad + cardHeight - 14);

  const link = document.createElement("a");
  link.download = `${filename.replace(/[^a-z0-9._-]+/gi, "-")}-snap.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
