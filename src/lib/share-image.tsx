import { ImageResponse } from "next/og";
import { site } from "@/features/site";

export const shareSize = { width: 1200, height: 630 };

/** The picture shown when a page is shared on WhatsApp, Facebook and others. */
export const shareImage = (title: string, line?: string) => new ImageResponse(
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1c1917", color: "#fff", padding: 80 }}>
    <div style={{ fontSize: 34, color: "#d6d3d1" }}>{site.fullName}</div>
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: title.length > 32 ? 78 : 96, fontWeight: 700, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
      {line && <div style={{ fontSize: 38, color: "#a5f3fc", marginTop: 28, maxWidth: 1000 }}>{line}</div>}
    </div>
    <svg width="1040" height="90" viewBox="0 0 1040 90" fill="none"><path d="M8 66C170 66 190 16 330 16s200 56 350 50 180-44 352-34" stroke="#22d3ee" strokeWidth="4" /><circle cx="330" cy="16" r="11" fill="#1c1917" stroke="#22d3ee" strokeWidth="4" /><circle cx="680" cy="66" r="11" fill="#1c1917" stroke="#22d3ee" strokeWidth="4" /></svg>
  </div>, shareSize);
