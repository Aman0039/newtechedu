import type { CSSProperties } from "react";

/** Where the packet ends up. It appears as the moving one, which starts after 1.7s, fades out at the same place. */
export const LostPacket = ({ after }: { after: number }) => (
  <g className="soft-in" style={{ animationDelay: `${1.4 + after}s`, animationDuration: "0.3s", animationFillMode: "backwards" } as CSSProperties}><rect x="497" y="191" width="18" height="18" rx="4" fill="#fbbf24" transform="rotate(20 506 200)" /><text x="528" y="184" fontSize="34" fill="#fbbf24" className="font-display font-bold">?</text></g>
);
