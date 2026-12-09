import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// Branded share card: notebook paper, highlighter on the result.
export function ogCard({ kicker, title, answer, footer }: { kicker: string; title: string; answer?: string | null; footer: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#faf8f3", position: "relative", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", left: 96, top: 0, bottom: 0, width: 3, background: "#ef9a9a" }} />
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 40 + i * 40, height: 2, background: "#ebe6da" }} />
        ))}
        <div style={{ display: "flex", flexDirection: "column", padding: "64px 80px 56px 140px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#111", display: "flex", alignItems: "center", justifyContent: "center", color: "#FDE047", fontSize: 34, fontWeight: 800 }}>✓</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#111", letterSpacing: -1 }}>Snapsolve</div>
            <div style={{ marginLeft: "auto", fontSize: 22, color: "#6b6a66", letterSpacing: 4, textTransform: "uppercase" }}>{kicker}</div>
          </div>
          <div style={{ display: "flex", marginTop: 56, fontSize: 64, fontWeight: 800, color: "#111", letterSpacing: -2, lineHeight: 1.05, maxWidth: 960 }}>{title}</div>
          {answer ? (
            <div style={{ display: "flex", marginTop: 36 }}>
              <div style={{ display: "flex", background: "#FDE047", padding: "10px 22px", fontSize: 44, fontWeight: 800, color: "#111", borderRadius: 8 }}>{answer}</div>
            </div>
          ) : null}
          <div style={{ display: "flex", marginTop: "auto", fontSize: 26, color: "#3b3b40" }}>{footer}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}

// Plain-text version of a LaTeX-ish string for images and titles.
export function plain(s: string) {
  return (s || "")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\(cdot|times)/g, "×")
    .replace(/\\pm/g, "±")
    .replace(/\\sqrt\{([^}]*)\}/g, "√$1")
    .replace(/\^\{?2\}?/g, "²")
    .replace(/\^\{?3\}?/g, "³")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
