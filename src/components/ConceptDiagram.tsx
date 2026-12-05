"use client";

import { useState } from "react";
import type { DiagramKind } from "@/data/docsData";
import { uiCopy, type Locale } from "@/lib/i18n";

type DiagramStep = {
  title: { en: string; ar: string };
  caption: { en: string; ar: string };
  boxes: { label: string; active?: boolean; items: string[] }[];
};

const DIAGRAMS: Record<DiagramKind, { heading: { en: string; ar: string }; steps: DiagramStep[] }> = {
  "event-loop": {
    heading: {
      en: "Event Loop: Call Stack, Microtasks & Macrotasks",
      ar: "حلقة الأحداث: مكدس الاستدعاء والمهام الدقيقة والكبيرة",
    },
    steps: [
      {
        title: { en: "Synchronous call runs first", ar: "الكود المتزامن يعمل أولاً" },
        caption: {
          en: "console.log('Start') enters the Call Stack and runs immediately.",
          ar: "يدخل console.log('Start') إلى مكدس الاستدعاء وينفذ فوراً.",
        },
        boxes: [
          { label: "Call Stack", active: true, items: ["console.log('Start')"] },
          { label: "Microtask Queue", items: [] },
          { label: "Callback Queue", items: [] },
        ],
      },
      {
        title: { en: "Async work is queued", ar: "المهام غير المتزامنة تدخل الصفوف" },
        caption: {
          en: "setTimeout goes to the Callback Queue; Promise.then goes to the Microtask Queue.",
          ar: "setTimeout يذهب لصف الردود، وPromise.then يذهب لصف المهام الدقيقة.",
        },
        boxes: [
          { label: "Call Stack", items: ["console.log('End')"] },
          { label: "Microtask Queue", active: true, items: ["Promise.then -> 'Microtask'"] },
          { label: "Callback Queue", items: ["setTimeout -> 'Timer'"] },
        ],
      },
      {
        title: { en: "Microtasks drain before timers", ar: "المهام الدقيقة تُنفذ قبل المؤقتات" },
        caption: {
          en: "Once the Call Stack is empty, the Event Loop flushes all Microtasks before taking the next Callback.",
          ar: "بعد فراغ المكدس، تُنفذ جميع المهام الدقيقة قبل أخذ مهمة المؤقت.",
        },
        boxes: [
          { label: "Call Stack", active: true, items: ["Promise.then -> 'Microtask'"] },
          { label: "Microtask Queue", items: [] },
          { label: "Callback Queue", items: ["setTimeout -> 'Timer'"] },
        ],
      },
      {
        title: { en: "Macrotask runs last", ar: "المهمة الكبيرة تعمل أخيراً" },
        caption: {
          en: "Finally, setTimeout callback moves onto the Call Stack and logs 'Timer'.",
          ar: "أخيراً ينتقل استدعاء setTimeout إلى مكدس الاستدعاء ليطبع 'Timer'.",
        },
        boxes: [
          { label: "Call Stack", active: true, items: ["setTimeout -> 'Timer'"] },
          { label: "Microtask Queue", items: [] },
          { label: "Callback Queue", items: [] },
        ],
      },
    ],
  },
  closures: {
    heading: {
      en: "Closures & Lexical Scope Chain",
      ar: "الإغلاق وسلسلة النطاق المعجمي",
    },
    steps: [
      {
        title: { en: "Outer function creates count", ar: "الدالة الخارجية تنشئ المتغير count" },
        caption: {
          en: "createCounter() allocates let count = 0 inside its local scope.",
          ar: "تقوم createCounter() بتعريف let count = 0 داخل نطاقها المحلي.",
        },
        boxes: [
          { label: "Global Scope", items: ["const counter = createCounter()"] },
          { label: "createCounter Scope", active: true, items: ["count = 0", "return () => ++count"] },
        ],
      },
      {
        title: { en: "Outer returns, closure keeps scope alive", ar: "تنتهي الدالة الخارجية ويبقى النطاق محفوظاً" },
        caption: {
          en: "Even after createCounter() finishes, the returned inner function retains a live reference to count.",
          ar: "حتى بعد انتهاء createCounter()، تحتفظ الدالة المُرجعة بمرجع حي للمتغير count.",
        },
        boxes: [
          { label: "counter() Closure", active: true, items: ["[[Environment]] -> count: 0"] },
          { label: "Call counter()", items: ["returns 1 -> count is now 1"] },
        ],
      },
      {
        title: { en: "Subsequent calls mutate the same variable", ar: "الاستدعاءات التالية تعدّل نفس المتغير" },
        caption: {
          en: "Calling counter() again reads and increments the preserved count to 2.",
          ar: "استدعاء counter() مجدداً يقرأ نفس المتغير المحفوظ ويرفعه إلى 2.",
        },
        boxes: [
          { label: "counter() Closure", active: true, items: ["[[Environment]] -> count: 2"] },
          { label: "Call counter()", items: ["returns 2"] },
        ],
      },
    ],
  },
  "type-narrowing": {
    heading: {
      en: "TypeScript Control-Flow Type Narrowing",
      ar: "تضييق الأنواع في تايب سكربت عبر تدفق التحكم",
    },
    steps: [
      {
        title: { en: "Union type starts broad", ar: "يبدأ النوع كاتحاد واسع" },
        caption: {
          en: "Before any check, input has type string | number. Only shared methods are allowed.",
          ar: "قبل الفحص، نوع input هو string | number ولا تُسمح إلا الدوال المشتركة.",
        },
        boxes: [
          { label: "Parameter", active: true, items: ["input: string | number"] },
          { label: "Allowed", items: ["toString()", "valueOf()"] },
        ],
      },
      {
        title: { en: "typeof guard narrows branch", ar: "شرط typeof يضيّق النوع في الفرع" },
        caption: {
          en: "Inside if (typeof input === 'string'), TypeScript narrows input to string.",
          ar: "داخل if (typeof input === 'string')، يضيّق تايب سكربت النوع إلى string.",
        },
        boxes: [
          { label: "if branch", active: true, items: ["input: string"] },
          { label: "Allowed", items: ["input.toUpperCase()", "input.trim()"] },
        ],
      },
      {
        title: { en: "Else branch automatically becomes number", ar: "فرع else يصبح number تلقائياً" },
        caption: {
          en: "After ruling out string, TypeScript knows the remaining branch must be number.",
          ar: "بعد استبعاد string، يعرف تايب سكربت أن الفرع المتبقي هو number حتماً.",
        },
        boxes: [
          { label: "else branch", active: true, items: ["input: number"] },
          { label: "Allowed", items: ["input.toFixed(2)"] },
        ],
      },
    ],
  },
};

export default function ConceptDiagram({
  kind,
  title,
  locale = "en",
}: {
  kind: DiagramKind;
  title?: string;
  locale?: Locale;
}) {
  const copy = uiCopy[locale];
  const config = DIAGRAMS[kind];
  const [stepIdx, setStepIdx] = useState(0);
  const step = config.steps[stepIdx];

  return (
    <div className="concept-diagram animate-fade-up">
      <div className="concept-diagram-header">
        <div>
          <span className="kicker">
            {copy.diagramStepPrefix} {stepIdx + 1} / {config.steps.length}
          </span>
          <h3 className="type-h3" style={{ marginTop: 4 }}>
            {title || config.heading[locale]}
          </h3>
        </div>
        <div style={{ display: "flex", gap: "var(--space-8)", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ minHeight: 36, fontSize: "12px" }}
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            {copy.diagramPrev}
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ minHeight: 36, fontSize: "12px" }}
            disabled={stepIdx === config.steps.length - 1}
            onClick={() => setStepIdx((i) => Math.min(config.steps.length - 1, i + 1))}
          >
            {copy.diagramNext}
          </button>
          {stepIdx > 0 && (
            <button
              type="button"
              className="btn-secondary"
              style={{ minHeight: 36, fontSize: "12px" }}
              onClick={() => setStepIdx(0)}
            >
              {copy.diagramReset}
            </button>
          )}
        </div>
      </div>

      <p style={{ fontSize: "14px", fontWeight: 600, marginBottom: 4 }}>{step.title[locale]}</p>
      <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "var(--space-16)" }}>
        {step.caption[locale]}
      </p>

      <div className="concept-diagram-grid">
        {step.boxes.map((box) => (
          <div key={box.label} className={`concept-box ${box.active ? "active" : ""}`}>
            <div className="concept-box-label">{box.label}</div>
            {box.items.length === 0 ? (
              <div className="concept-box-empty">—</div>
            ) : (
              box.items.map((item) => (
                <div key={item} className="concept-box-item">
                  {item}
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
