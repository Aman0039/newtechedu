import { Check } from "lucide-react";
import type { CourseOption } from "@/features/courses";
import { cn } from "@/lib/utils";
import { FieldError } from "./field";

/** Courses as small cards. Underneath they are ordinary radio buttons, so arrow keys and screen readers work. */
export function CourseChoice({ courses, id, error, unsure, hideLegend, chosen }: { courses: CourseOption[]; chosen?: string; id: string; error?: string; unsure?: boolean; hideLegend?: boolean }) {
  const options = [...courses, ...(unsure ? [{ name: "Not sure yet", short: "We will help you choose" }] : [])];
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={cn("mb-1.5 font-semibold", hideLegend && "sr-only")}>Course</legend>
      <div className={cn("grid grid-cols-2 gap-2 sm:gap-2.5", unsure ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
        {options.map(({ name, short }) => (
          <label key={name} className={cn("relative cursor-pointer rounded-lg border bg-card px-3 py-2 transition-colors hover:border-primary has-checked:border-primary has-checked:bg-cyan-50 has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/60 sm:py-3", error ? "border-destructive" : "border-input", name === "Not sure yet" && "max-sm:col-span-2")}>
            <input type="radio" name="course" value={name} defaultChecked={name === chosen} aria-label={`${name}: ${short}`} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
            <strong className="block pr-5 leading-tight [overflow-wrap:anywhere]">{name}</strong>
            <span className="mt-0.5 block text-[0.8125rem] leading-[1.15rem] text-muted-foreground">{short}</span>
            <Check aria-hidden="true" className="absolute right-2 top-2 hidden size-4 rounded-full bg-primary p-0.5 text-white peer-checked:block" strokeWidth={4} />
          </label>
        ))}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}
