import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "./logo";

/** The dark full page for "not found" and "could not load": plain words beside a break in the New Tech line. */
export const LostPage = ({ title, actions, art, children }: { title: string; actions: ReactNode; art: ReactNode; children: ReactNode }) => (
  <main className="relative flex min-h-dvh flex-col overflow-hidden bg-ink text-white">
    <div className="shell pt-5"><Link href="/" aria-label="New Tech, home" className="inline-flex min-h-11 items-center"><Logo inverse /></Link></div>
    <div className="shell grid flex-1 content-center items-center gap-10 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 [&>*]:min-w-0">
      <div>
        <h1 className="text-[2.75rem] leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
        <div className="mt-5 max-w-lg text-lg text-stone-300 sm:text-xl">{children}</div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
      </div>
      {art}
    </div>
  </main>
);

/** The N with its last line cut. The point at the end is the page that is missing. */
export const brokenLine = "M90 430V70L300 430V300";
export const LinePoints = ({ children }: { children?: ReactNode }) => (
  <>
    <path d="M300 246V112" stroke="#0e7490" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 15" />
    <circle cx="300" cy="70" r="24" stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 9" />
    {children}
    {[[90, 430], [90, 70], [300, 430]].map(([cx, cy], at) => <circle key={at} cx={cx} cy={cy} r="21" fill="#fff" className="pop-node" style={{ "--at": at * 1.6 } as React.CSSProperties} />)}
  </>
);
