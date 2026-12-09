import { ImageResponse } from "next/og";

export const alt = "Al Sole Catering – Catering mit Lieferung in Wedel & Hamburg";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fbf6ee", position: "relative", fontFamily: "serif" }}>
        <div style={{ position: "absolute", right: -120, top: 80, width: 520, height: 520, borderRadius: 9999, background: "#e8a33d" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 190, background: "#2f5d62" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "80px 90px", color: "#2b2119", position: "relative" }}>
          <div style={{ fontSize: 30, letterSpacing: 6, textTransform: "uppercase", color: "#b8492a", fontFamily: "sans-serif", fontWeight: 700 }}>Catering · Wedel & Hamburg</div>
          <div style={{ fontSize: 108, marginTop: 24, lineHeight: 1 }}>Al Sole Catering</div>
          <div style={{ fontSize: 40, marginTop: 28, maxWidth: 760, fontFamily: "sans-serif", color: "#5a4a3c" }}>Mediterran gekocht. Zu Ihnen gebracht.</div>
        </div>
      </div>
    ),
    size,
  );
}
