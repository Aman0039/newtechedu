"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { selectClass } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { clearLogs, markLog } from "@/features/admin-actions";
import { areas, type Area, type MarkState, type ProblemGroup } from "@/features/problems";
import { cn, formatDateTime } from "@/lib/utils";
import { AdminHeader, DeleteDialog, Empty, Saved, useAdminAction } from "./parts";

const When = ({ iso }: { iso: string }) => <time dateTime={iso}>{formatDateTime(iso)}</time>;
const views = { open: "Open", acknowledged: "Acknowledged", fixed: "Fixed", all: "All" } as const;
type View = keyof typeof views;
const inView = (view: View, state: MarkState) => view === "all" || (view === "open" ? state !== "fixed" : state === view);
const said: Record<MarkState, string> = { new: "Problem reopened", acknowledged: "Problem acknowledged", fixed: "Problem marked as fixed" };

export function LogsManager({ groups, readAt }: { groups: (ProblemGroup & { advice: string })[]; /** Buttons act only on what was on the screen at this moment. */ readAt: number }) {
  const action = useAdminAction(), router = useRouter();
  const count = useRef<HTMLParagraphElement>(null);
  const [area, setArea] = useState<"all" | Area>("all");
  const [view, setView] = useState<View>("open");
  const [clearing, setClearing] = useState(false);
  const present = (Object.keys(areas) as Area[]).filter((name) => groups.some((group) => group.area === name));
  const chosen = area !== "all" && present.includes(area) ? area : "all";
  const found = groups.filter((group) => (chosen === "all" || group.area === chosen) && inView(view, group.state));
  const left = groups.filter((group) => inView("open", group.state)).length;
  // The button that was pressed goes away, so the keyboard moves to the count above the list.
  const mark = ({ area, message }: ProblemGroup, state: MarkState) => action.run(() => markLog({ area, message, state, seen: readAt }), said[state], () => count.current?.focus({ preventScroll: true }));
  return (
    <>
      <AdminHeader title="Logs"><Button variant="outline" onClick={() => router.refresh()}><RefreshCw />Refresh</Button>{groups.length > 0 && <Button variant="outline" onClick={() => setClearing(true)}><Trash2 />Clear all logs</Button>}</AdminHeader>
      <p className="-mt-3 mb-6 max-w-2xl text-muted-foreground lg:-mt-5">What went wrong on the website, and what you can do about it. Logs hold no names or phone numbers, and are deleted after 60 days.</p>
      <Saved message={action.message} error={action.error} />
      {!groups.length ? <Empty title="No problems found">When something fails on the website, it appears here with the time and what to do.</Empty> : <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p ref={count} tabIndex={-1} role="status" className="text-muted-foreground outline-none">{found.length} {found.length === 1 ? "problem" : "different problems"}</p>
          <div className="grid w-full grid-cols-2 gap-3 sm:w-auto sm:grid-cols-[11rem_12rem]">
            <select aria-label="Status" className={selectClass} value={view} onChange={(event) => setView(event.target.value as View)}>{(Object.keys(views) as View[]).map((name) => <option key={name} value={name}>{views[name]} ({groups.filter((group) => inView(name, group.state)).length})</option>)}</select>
            <select aria-label="Part of the website" className={selectClass} value={chosen} onChange={(event) => setArea(event.target.value as Area)}><option value="all">All parts</option>{present.map((name) => <option key={name} value={name}>{areas[name]}</option>)}</select>
          </div>
        </div>
        {!found.length ? <Empty title={view === "open" ? "Nothing left to fix" : "Nothing here"}>{view === "open" ? "Fixed problems are still listed under Status, Fixed. If one happens again, it comes back here." : "Choose another status or part of the website."}</Empty> : <ul className="divide-y overflow-hidden rounded-xl border bg-card">{found.map((group) => (
          <li key={group.id} className="grid gap-x-8 gap-y-4 p-4 sm:p-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"><strong className="text-base text-foreground">{areas[group.area]}</strong><When iso={group.at} />{group.times > 1 && <span className="font-semibold text-notice">Keeps happening since <When iso={group.first} /></span>}</p>
              <p id={group.id} className="mt-1.5 text-lg leading-snug [overflow-wrap:anywhere]">{group.message}</p>
              {(group.page || group.device) && <p className="mt-1.5 text-sm text-muted-foreground [overflow-wrap:anywhere]">{[group.page && `Page ${group.page}`, group.device].filter(Boolean).join(", ")}</p>}
              {group.back && <p className="mt-2 font-semibold text-notice">It happened again after you marked it as fixed.</p>}
              {group.state !== "new" && <p className={cn("mt-2 flex items-center gap-2 font-semibold", group.state === "fixed" ? "text-success" : "text-muted-foreground")}>{group.state === "fixed" ? <Check className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}{group.state === "fixed" ? "Fixed" : "Acknowledged"}, <When iso={group.markedAt!} /></p>}
            </div>
            <div className="flex flex-col gap-3">
              <div className="rounded-lg bg-secondary p-3.5"><h2 className="text-base">What to do</h2><p className="mt-1 leading-snug">{group.advice}</p></div>
              <div className="flex flex-wrap gap-3">
                {group.state === "new" && <Button variant="outline" className="flex-1" aria-describedby={group.id} disabled={action.pending} onClick={() => mark(group, "acknowledged")}><Eye />Acknowledge</Button>}
                {group.state !== "fixed" && <Button className="flex-1" aria-describedby={group.id} disabled={action.pending} onClick={() => mark(group, "fixed")}><Check />Fixed</Button>}
                {group.state !== "new" && <Button variant="outline" className="flex-1" aria-describedby={group.id} disabled={action.pending} onClick={() => mark(group, "new")}><RotateCcw />Reopen</Button>}
              </div>
            </div>
          </li>))}</ul>}
      </>}
      <DeleteDialog name={!clearing ? null : left ? `All logs, including ${left} open ${left === 1 ? "problem" : "problems"}` : "All logs"} pending={action.pending} onCancel={() => setClearing(false)} onDelete={() => action.run(() => clearLogs(readAt), "Logs cleared", () => setClearing(false))} />
    </>
  );
}
