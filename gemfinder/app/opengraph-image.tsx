import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "GemFinder — AI deal finder for Temu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F1F3EF",
          color: "#14332A",
          fontFamily: "Georgia, serif",
        }}
      >
        <svg width="140" height="140" viewBox="0 0 64 64">
          <polygon
            points="32,2 58,20 48,58 16,58 6,20"
            fill="#1C9E68"
            stroke="#0E7A4E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polyline
            points="6,20 32,30 58,20 M32,30 32,2 M16,58 32,30 48,58"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
        </svg>
        <div style={{ fontSize: 72, fontWeight: 700, marginTop: 24 }}>GemFinder</div>
        <div style={{ fontSize: 32, color: "#4A5F57", marginTop: 12 }}>
          Temu has gems. Most people can&apos;t find them.
        </div>
        <div
          style={{
            fontSize: 22,
            color: "#0E7A4E",
            marginTop: 28,
            padding: "10px 26px",
            border: "2px solid #1C9E68",
            borderRadius: 999,
          }}
        >
          AI reads the reviews · compares duplicates · returns the top 3
        </div>
      </div>
    ),
    size
  );
}
