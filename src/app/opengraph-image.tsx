import { ImageResponse } from "next/og";

export const alt = "Syntax — Programming, explained simply";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#FAFAF8",
          color: "#20211E",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#20211E",
              color: "#FAFAF8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            &lt;/&gt;
          </div>
          <span style={{ fontSize: 32, fontWeight: 700 }}>syntax</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.04em" }}>
            Programming, explained simply.
          </div>
          <div style={{ fontSize: 28, color: "#585A54", maxWidth: 880 }}>
            Bilingual (EN / AR) JavaScript &amp; TypeScript docs with an interactive playground and Payload CMS.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "10px 20px", borderRadius: 10, background: "#E8A20C", color: "#2B210A", fontSize: 20, fontWeight: 700 }}>
            JS
          </div>
          <div style={{ padding: "10px 20px", borderRadius: 10, background: "#3977E9", color: "#FFFFFF", fontSize: 20, fontWeight: 700 }}>
            TS
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
