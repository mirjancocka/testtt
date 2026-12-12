import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="140" height="140" viewBox="0 0 32 32">
          <path d="M9 11V9.5A1.5 1.5 0 0 1 10.5 8H12M20 8h1.5A1.5 1.5 0 0 1 23 9.5V11M23 21v1.5a1.5 1.5 0 0 1-1.5 1.5H20M12 24h-1.5A1.5 1.5 0 0 1 9 22.5V21" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M12.2 16.4l2.6 2.6 5.2-6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>
    ),
    size,
  );
}
