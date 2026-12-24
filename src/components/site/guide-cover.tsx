import { cn } from "@/lib/utils";

/** The study guide shows its real pages. Every other PDF gets the drawn cover below. */
export const GUIDE_ID = "new-tech-study-guide";

/** The title in rows short enough for the cover, three at most. */
function lines(title: string) {
  const rows: string[] = [];
  for (const word of title.split(/\s+/)) {
    if (rows.length && `${rows.at(-1)} ${word}`.length <= 14) rows[rows.length - 1] += ` ${word}`;
    else rows.push(word);
  }
  return rows.length > 3 ? [...rows.slice(0, 2), `${rows[2]}…`] : rows;
}

/** A drawn front page for a PDF: the New Tech "N" with a chapter at each corner. */
export function GuideCover({ title = "Computer Study Guide", className }: { title?: string; className?: string }) {
  const rows = lines(title);
  return (
    <svg viewBox="0 0 240 338" aria-hidden="true" className={cn("mx-auto w-48 -rotate-3 drop-shadow-2xl sm:w-60", className)} fill="none">
      <rect x="0.5" y="0.5" width="239" height="337" rx="6" fill="#292524" stroke="#57534e" />
      <path d="M42 196V72l156 124V72" stroke="#0e4a5c" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42 196V72l156 124V72" stroke="#22d3ee" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {[[42, 196], [42, 72], [198, 196], [198, 72]].map(([x, y], index) => <g key={index}><circle cx={x} cy={y} r="14" fill="#fff" /><text x={x} y={y! + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1917" className="font-display">{index + 1}</text></g>)}
      <text x="20" y="28" fontSize="11" fontWeight="700" fill="#fff" className="font-display">New Tech</text>
      <text fontSize={rows.length > 2 ? 23 : 27} fontWeight="700" fill="#fff" className="font-display">{rows.map((row, index) => <tspan key={index} x="20" y={(rows.length > 2 ? 248 : 264) + index * (rows.length > 2 ? 25 : 28)}>{row}</tspan>)}</text>
      <path d="M20 312h90m20 0h90" stroke="#57534e" />
    </svg>
  );
}
