import Image from "next/image";
import { drawings, type PublicCourse } from "@/features/courses";
import { courseArt } from "@/features/drawings.mjs";
import { cn } from "@/lib/utils";
import { Drawing } from "./drawing";
import { LazyDrawing } from "./lazy-drawing";

/** A course's photo, or its drawing when it has none. Give it a shape. `lazy` fetches the drawing when the visitor comes near; `sizes` is how wide the photo is shown. */
export function CoursePicture({ course, lazy, first, sizes, className, drawingClass }: { course: Pick<PublicCourse, "art" | "photo">; lazy?: boolean; /** Seen at once, so it does not wait. */ first?: boolean; sizes: string; className?: string; drawingClass?: string }) {
  if (course.photo) return <div className={cn("relative overflow-hidden bg-stone-200", className)}><Image src={course.photo} alt="" fill sizes={sizes} preload={first} draggable={false} className="object-cover" /></div>;
  if (lazy) return <LazyDrawing slug={course.art} className={cn(className, drawingClass)} />;
  return <Drawing svg={courseArt(drawings[course.art])} className={cn(className, drawingClass)} />;
}
