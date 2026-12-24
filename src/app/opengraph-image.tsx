import { ImageResponse } from "next/og";

export const alt = "New Tech Computer Education Center: learn computers by using them";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fff", padding: 80 }}>
      <div style={{ fontSize: 34, color: "#d6d3d1" }}>New Tech Computer Education Center</div>
      <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>Learn computers by using them.</div>
      <svg width="1040" height="90" viewBox="0 0 1040 90" fill="none"><path d="M8 66C170 66 190 16 330 16s200 56 350 50 180-44 352-34" stroke="#22d3ee" strokeWidth="4" /><circle cx="330" cy="16" r="11" fill="#1c1917" stroke="#22d3ee" strokeWidth="4" /><circle cx="680" cy="66" r="11" fill="#1c1917" stroke="#22d3ee" strokeWidth="4" /></svg>
    </div>, size);
}
