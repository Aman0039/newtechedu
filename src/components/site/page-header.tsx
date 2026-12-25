import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const onDark = { primary: "bg-signal text-cyan-950 hover:bg-cyan-300", outline: "border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" };

/** The dark first screen of every page: what the page is for, beside one real object from its subject. */
export function PageHeader({ title, children, visual, calm, behind }: { title: string; children?: ReactNode; visual?: ReactNode; /** A lower one, for pages people came to read. */ calm?: boolean; /** Starts behind the floating bar, for a picture that hangs from the top. */ behind?: boolean }) {
  const long = title.length > 40 || title.split(/\s/).some((word) => word.length > 11); // Smaller letters, so it fits beside the picture.
  return (
    <header className={cn("relative overflow-hidden bg-ink text-white", behind && "-mt-20 pt-20")}>
      <div className={cn("shell relative grid items-center gap-10 [&>*]:min-w-0", calm ? "py-12 lg:py-16" : "py-12 lg:min-h-[34rem] lg:py-16", visual && (calm ? "lg:grid-cols-[auto_1fr]" : "lg:grid-cols-[1fr_1.15fr] lg:gap-16"))}>
        <div className={cn(calm && visual && "lg:order-2")}>
          <h1 className={cn("max-w-3xl leading-[1.05] [overflow-wrap:anywhere]", long && !calm ? "text-[2rem] sm:text-5xl" : calm ? "text-4xl sm:text-5xl" : "text-[2.75rem] sm:text-6xl lg:text-7xl")}>{title}</h1>
          {children && <div className="mt-5 max-w-xl text-lg text-stone-300 sm:text-xl">{children}</div>}
        </div>
        {visual && <div>{visual}</div>}
      </div>
    </header>
  );
}
