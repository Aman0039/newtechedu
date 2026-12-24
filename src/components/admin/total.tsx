import Counter from "@/components/bits/Counter";

/** One dashboard total. Screen readers get the plain number; the rolling digits are only for the eye. */
export function Total({ value, suffix = "" }: { value: number | null; suffix?: string }) {
  if (value === null) return <span className="mt-1 block font-display text-4xl font-bold">None yet</span>;
  return <><span className="sr-only">{value}{suffix}</span><span aria-hidden="true" className="mt-1 block font-display text-4xl font-bold"><Counter value={value} suffix={suffix} locale="en-IN" fontSize="inherit" style={{ lineHeight: "inherit" }} /></span></>;
}
