import type { Course } from "@/lib/schemas";

/** New Tech's own drawings, by the name of their file under /art. A course shows one of them unless it has a photo. */
export const drawings = {
  "adca-plus": "ADCA+", dca: "DCA", "tally-gst": "Tally & GST", dtp: "DTP", gst: "GST", ccc: "CCC", "ms-office": "MS Office", typing: "Typing",
} as const;
export type DrawingSlug = keyof typeof drawings;
export const drawingSlugs = Object.keys(drawings) as [DrawingSlug, ...DrawingSlug[]];

/** What a visitor may want. The admin says which of these each course fits. */
export const goalNames = ["Start from zero", "Work in an office", "Work in accounts", "Design and print", "Pass a typing test"] as const;

/** All courses in the order visitors see them, and the main switch for prices. */
export interface CourseBook { showPrices: boolean; courses: Course[] }
/** What visitors may know about a course. The price is here only when it is shown. */
export type PublicCourse = Omit<Course, "price" | "offerPrice" | "priceNote" | "showPrice" | "status"> & { fee?: Fee };
/** The offer, when there is one, is what a student pays. */
export interface Fee { original: number; offer: number | null; note: string }
export const toPay = (fee: Fee) => fee.offer ?? fee.original;

export const priceShown = (book: Pick<CourseBook, "showPrices">, course: Pick<Course, "price" | "showPrice">) => book.showPrices && course.showPrice && course.price !== null;

/** Drafts and hidden prices stop here, so they never reach a page, its data or a search engine. */
export const publicCourses = (book: CourseBook): PublicCourse[] => book.courses.filter((course) => course.status === "published").map((course) => {
  const { id, slug, name, long, short, duration, badge, description, suits, career, topics, goals, practice, art, photo, home, updatedAt } = course;
  const open = { id, slug, name, long, short, duration, badge, description, suits, career, topics, goals, practice, art, photo, home, updatedAt };
  return priceShown(book, course) ? { ...open, fee: { original: course.price!, offer: course.offerPrice, note: course.priceNote } } : open;
});

/** The home page has room for four. The courses the admin ticked come first, and others fill the places that are left. */
export const homeCourses = <T extends { home: boolean }>(courses: T[]) => [...courses].sort((a, b) => Number(b.home) - Number(a.home)).slice(0, 4);

/** The courses for each goal. One made for that goal alone comes before one that fits several. */
export const goalsOf = (courses: Pick<PublicCourse, "slug" | "goals">[]) => goalNames.map((label) => ({ label, courses: courses.filter((course) => course.goals.includes(label)).sort((a, b) => a.goals.length - b.goals.length).map((course) => course.slug) })).filter((goal) => goal.courses.length);
/** As many names as fit in a line of search results or a shared picture. */
export const named = (courses: Pick<PublicCourse, "name">[], room: number) => { let count = courses.length; const line = () => courses.slice(0, count).map(({ name }) => name).join(", "); while (count > 1 && line().length > room) count--; return line(); };
/** The best known courses, in the short words people search for. When too few of them are taught, the first courses are named instead. */
const wellKnown = { "ADCA+": "ADCA", DCA: "DCA", "Tally & GST": "Tally", GST: "GST", "MS Office": "MS Office" };
export const headline = (courses: Pick<PublicCourse, "name">[]) => {
  const known = Object.entries(wellKnown).filter(([name]) => courses.some((course) => course.name === name)).map(([, word]) => word);
  return known.length > 2 ? known : courses.slice(0, 4).map(({ name }) => name);
};
/** The course cards in forms. */
export const courseOptions = (courses: PublicCourse[]) => courses.map(({ name, short }) => ({ name, short }));
export type CourseOption = ReturnType<typeof courseOptions>[number];

const rupeeFormat = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const rupees = (amount: number) => rupeeFormat.format(amount);

/** "3 months" as search engines read it: P3M. */
export const isoDuration = (duration: string) => { const [count, unit] = duration.split(" "); return `P${count}${unit![0]!.toUpperCase()}`; };

/** Topics as the admin types them: one on each line, with an explanation after a colon. */
export const writeTopics = (topics: Course["topics"]) => topics.map(({ name, note }) => (note ? `${name}: ${note}` : name)).join("\n");
export const readTopics = (text: string): Course["topics"] => text.split("\n").filter((line) => line.trim()).map((line) => { const [name, ...rest] = line.split(":"); return { name: name!.trim(), note: rest.join(":").trim() }; });
