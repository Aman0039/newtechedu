import { courseArt, networkArt, omrArt, partsArt } from "@/features/drawings.mjs";
import type { TopicSlug } from "@/features/topics";
import { cn } from "@/lib/utils";
import { Drawing } from "./drawing";

/** All five in one shape: the part of each study guide drawing that says most, on a colour it is readable on. */
const crop = (svg: string, box: string) => svg.replace(/viewBox="[^"]*"/, `viewBox="${box}"`);
const art: Record<TopicSlug, [svg: string, back: string]> = {
  "computer-basics": [crop(partsArt(), "20 26 555 312"), "bg-stone-200"],
  "ms-office": [courseArt("MS Office"), ""],
  "internet-networking": [crop(networkArt(), "60 214 475 267"), "bg-cyan-100"],
  "full-forms": [crop(omrArt(), "52 14 620 349"), "bg-cyan-100"],
  "tally-gst": [courseArt("Tally & GST"), ""],
};

export const TopicArt = ({ slug, className }: { slug: TopicSlug; className?: string }) => <Drawing svg={art[slug][0]} className={cn("overflow-hidden", art[slug][1], className)} />;
