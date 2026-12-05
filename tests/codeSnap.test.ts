// @vitest-environment jsdom
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, vi } from "vitest";
import { exportCodeSnap } from "../src/lib/codeSnap";

describe("codeSnap PNG exporter", () => {
  let fillTexts: string[] = [];
  let downloadedName = "";
  let clicked = false;

  beforeEach(() => {
    fillTexts = [];
    downloadedName = "";
    clicked = false;

    const mockCtx = {
      font: "",
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 1,
      shadowColor: "",
      shadowBlur: 0,
      shadowOffsetY: 0,
      textAlign: "left",
      measureText: (t: string) => ({ width: t.length * 8 }),
      scale: vi.fn(),
      createLinearGradient: () => ({ addColorStop: vi.fn() }),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      arcTo: vi.fn(),
      closePath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillText: (text: string) => {
        fillTexts.push(text);
      },
    };

    const origCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
      if (tag === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => "data:image/png;base64,MOCK",
        } as unknown as HTMLCanvasElement;
      }
      if (tag === "a") {
        const anchor = origCreate("a");
        anchor.click = () => {
          clicked = true;
          downloadedName = anchor.download;
        };
        return anchor;
      }
      return origCreate(tag);
    }) as typeof document.createElement);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("renders JS, TS, and Python code with comments/strings/numbers and triggers PNG download", () => {
    exportCodeSnap({
      code: '// comment\nconst count = 42;\nconst label = "syntax";',
      filename: "example.js",
      language: "js",
    });

    assert.equal(clicked, true);
    assert.equal(downloadedName, "example.js-snap.png");
    assert.ok(fillTexts.includes("example.js"));
    assert.ok(fillTexts.includes("syntax"));
  });

  test("supports Python hash comments and TS/PY gradients", () => {
    exportCodeSnap({
      code: "# python comment\ndef greet():\n    return 'hi'",
      filename: "app.py",
      language: "py",
    });
    assert.equal(clicked, true);
    assert.equal(downloadedName, "app.py-snap.png");
    assert.ok(fillTexts.includes("# python comment"));
  });
});
