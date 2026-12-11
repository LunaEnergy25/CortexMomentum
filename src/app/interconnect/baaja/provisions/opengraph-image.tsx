import { ImageResponse } from "next/og";

// Link-preview card for the BAAJA provisions page.
export const alt = "BAAJA provisions explained, by project type";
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
          <div style={{ fontSize: 68, lineHeight: 1.15, fontWeight: 700 }}>BAAJA provisions explained</div>
          <div style={{ fontSize: 34, lineHeight: 1.35, color: "#cbd5e1", marginTop: 24, fontFamily: "sans-serif" }}>
            A short summary of each provision, who is affected, which agency acts and when, by project type.
          </div>
        </div>
        <div style={{ width: 120, height: 6, background: "#22d3ee" }} />
      </div>
    ),
    size,
  );
}
