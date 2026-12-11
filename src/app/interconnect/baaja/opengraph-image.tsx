import { ImageResponse } from "next/og";

// Link-preview card for the BAAJA timeline page.
export const alt = "BAAJA: what happens next. The timeline for the new permitting law, 2027 to 2028";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "#020617",
          color: "#f8fafc",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 6, color: "#94a3b8", fontFamily: "sans-serif" }}>CORTEX MOMENTUM</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, lineHeight: 1.15, fontWeight: 700 }}>BAAJA: what happens next</div>
          <div style={{ fontSize: 34, lineHeight: 1.35, color: "#cbd5e1", marginTop: 24, fontFamily: "sans-serif" }}>
            The timeline for the new permitting law, 2027 to 2028, and what each date puts back on the table.
          </div>
        </div>
        <div style={{ width: 120, height: 6, background: "#22d3ee" }} />
      </div>
    ),
    size,
  );
}
