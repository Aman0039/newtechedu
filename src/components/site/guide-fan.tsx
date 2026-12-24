import type { CSSProperties } from "react";
import Image from "next/image";
import { Seen } from "@/components/motion/seen";
import { cn } from "@/lib/utils";
import styles from "./guide-fan.module.css";

/** Real pages of the study guide, the back one first. */
const pages = [
  { number: 5, open: "translate(38%, 3%) rotate(13deg)" },
  { number: 3, open: "translate(19%, 0) rotate(5deg)" },
  { number: 1, open: "rotate(-4deg)" },
];

export const GuideFan = ({ className }: { className?: string }) => (
  <Seen className={cn("relative aspect-square", className)}>
    {pages.map((page, index) => <Image key={page.number} src={`/images/guide/${page.number}.webp`} alt={page.number === 1 ? "Front page of the New Tech Computer Study Guide" : ""} width={640} height={905} sizes="(min-width: 1024px) 340px, 60vw" style={{ "--open": page.open, "--turn": index } as CSSProperties} className={cn("absolute left-[4%] top-[4%] h-auto w-[64%] rounded-lg shadow-2xl shadow-black/60 ring-1 ring-white/15", styles.page)} />)}
  </Seen>
);
