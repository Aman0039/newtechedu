import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SplitFlapText from "@/components/bits/SplitFlapText";
import { cn, formatDate } from "@/lib/utils";

const GAP = 3;
const TILE = 0.78; // Width of a tile, in the tile's own font size.

/** Words that fit on each row. A word longer than a row carries on in the next one. */
function wrap(text: string, columns: number) {
  const rows: string[] = [];
  for (const word of text.split(/\s+/).flatMap((part) => part.match(new RegExp(`.{1,${columns}}`, "g")) ?? [])) {
    const last = rows.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= columns) rows[rows.length - 1] = `${last} ${word}`;
    else rows.push(word);
  }
  return rows;
}

function Tiles({ rows, columns, color = "#ffffff" }: { rows: string[]; columns: number; color?: string }) {
  return (
    <SplitFlapText aria-hidden="true" turn columns={columns} padTo={rows.length * columns} text={rows.map((row) => row.padEnd(columns)).join("")}
      charset="alpha" flipsPerChar={1} flipDuration={0.18} stagger={0.042} depth={0.55} gap={GAP} tileRadius={4} tileColor="#3d3835" textColor={color}
      fontSize={`calc((100cqw - ${(columns - 1) * GAP}px) / ${(columns * TILE).toFixed(2)})`}
      style={{ fontFamily: "var(--font-display)", fontWeight: 700, letterSpacing: 0, "--split-flap-char": "0.8em" } as CSSProperties} />
  );
}

/** Every row of the board at one screen size: the words, an empty row when there is space, then the date. */
function Rows({ title, date, columns, className }: { title: string; date?: string; columns: number; className: string }) {
  const rows = wrap(title, columns);
  while (rows.length < 3) rows.push("");
  return <div className={cn("grid gap-3", className)}><Tiles rows={rows} columns={columns} />{date && <Tiles rows={[date]} columns={columns} color="#22d3ee" />}</div>;
}

const plain = (text: string) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...");
const frame = "relative block rounded-2xl bg-[#0c0a09] p-3.5 ring-1 ring-white/15 sm:p-5";
/** Two rods, so the board hangs from the top of the page like the one in a station. */
const rods = <span aria-hidden="true" className="absolute inset-x-[18%] bottom-full hidden h-screen justify-between lg:flex"><span className="w-1.5 bg-stone-700" /><span className="w-1.5 bg-stone-700" /></span>;
const Width = ({ children }: { children: ReactNode }) => <div className="@container mt-3">{children}</div>;

/** The newest notice on a station departure board. The tiles have only English letters, so a title in another script is shown as text. */
export function NoticeBoard({ notice }: { notice?: { title: string; slug: string; publishedAt: string } }) {
  if (!notice) return (
    <div className={cn(frame, "max-w-2xl")}>{rods}<p className="text-lg text-stone-300">There are no notices right now.</p>
      <Width><Rows title="NO NEW NOTICES" columns={14} className="sm:hidden" /><Rows title="NO NEW NOTICES" columns={18} className="max-sm:hidden" /></Width></div>
  );
  const date = formatDate(notice.publishedAt);
  const words = plain(notice.title).toUpperCase();
  const long = words.length > 45;
  return (
    <Link href={`/notices/${notice.slug}`} className={cn(frame, "group max-w-2xl transition-shadow hover:ring-signal/70")}>
      {rods}
      <span className="block text-lg text-stone-300">Newest notice</span>
      <span className="sr-only">{notice.title}, {date}.</span>
      {/^[\x20-\x7e]+$/.test(words) ? (
        <Width><Rows title={words} date={date.toUpperCase()} columns={long ? 15 : 12} className="sm:hidden" /><Rows title={words} date={date.toUpperCase()} columns={long ? 23 : 18} className="max-sm:hidden" /></Width>
      ) : (
        <div aria-hidden="true" className="mt-3 rounded-lg bg-[#3d3835] p-5 text-[1.75rem] font-semibold leading-snug text-white [overflow-wrap:anywhere] sm:p-7 sm:text-4xl sm:leading-snug">{notice.title}<span className="mt-4 block font-display text-xl font-bold text-signal sm:text-2xl">{date}</span></div>
      )}
      <span className="mt-3 flex min-h-8 items-center justify-end gap-2 text-lg font-semibold text-signal">Read this notice<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
    </Link>
  );
}
