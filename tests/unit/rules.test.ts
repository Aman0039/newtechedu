import { expect, test } from "vitest";
import questions from "@content/seed/questions.json";
import resources from "@content/seed/resources.json";
import notices from "@content/seed/notices.json";
import { buildReport, eventKey, monthsBetween, parseEventKey, type ActivityEvent } from "@/features/analytics";
import { cleanNumber, formatIssueDate, maskName, pickCertificate } from "@/features/certificates";
import { drill, type Person } from "@/features/drill";
import { courses, goals } from "@/features/courses";
import { topicNotes } from "@/features/course-topics";
import { adviceFor, areas, groupProblems, scrub, type Area } from "@/features/problems";
import { topicSlugs } from "@/features/topics";
import { condense, niceMax, smoothLine } from "@/lib/chart";
import { enquirySchema, phoneSchema, questionInput } from "@/lib/schemas";
import { slugify } from "@/lib/utils";

test.each(["9876543210", "+919876543210", "919876543210", "09876543210", "98765 43210", "+91 98765-43210"])("accepts the phone number %s", (value) => expect(phoneSchema.parse(value)).toBe("+919876543210"));
test.each(["", "12345", "1234567890", "98765432101", "+1 415 555 0100", "abcdefghij"])("rejects the phone number '%s'", (value) => expect(phoneSchema.safeParse(value).success).toBe(false));
test("long and Hindi names are fine, markup is not", () => {
  const base = { phone: "9876543210", email: "", course: "DCA" };
  for (const name of ["Venkatanarasimharajuvaripeta Subramaniam", "सतीश पाठक", "Md. O'Neil-Khan"]) expect(enquirySchema.safeParse({ ...base, name }).success).toBe(true);
  expect(enquirySchema.safeParse({ ...base, name: "<b>x</b>" }).success).toBe(false);
  expect(enquirySchema.safeParse({ ...base, name: "Asha", course: "Hacking" }).success).toBe(false);
});

test.each(["A", "1 OR 1=1", "A = A", "12.5", "-12345", "123", "", "1234567890123"])("certificate input '%s' never reaches the sheet", (value) => expect(cleanNumber(value)).toBeNull());
test("certificate lookup needs an exact match and hides private details", () => {
  const rows = [["Certificate No", "Reg"], [12345, 9, "Test Student", "Ram Kumar", "DCA", "Date(2024,0,5)", "Secret address"]];
  expect(pickCertificate(rows, "1234")).toBeNull();
  const found = pickCertificate(rows, "12345")!;
  expect(found).toEqual({ number: "12345", name: "Test Student", father: "R•••• K••••", course: "DCA", issued: "05-01-2024" });
  expect(JSON.stringify(found)).not.toMatch(/address|Kumar/);
});
test("issue dates with and without a time", () => {
  expect(formatIssueDate("Date(2024,11,31,0,0,0)")).toBe("31-12-2024");
  expect(formatIssueDate("05/01/2024")).toBe("05/01/2024");
  expect(formatIssueDate(null)).toBe("Not recorded");
  expect(maskName("  ")).toBe("");
});

test("activity survives the trip through a file name", () => {
  const event: ActivityEvent = { type: "test", at: Date.parse("2027-01-05T10:00:00Z"), subject: "ms-office", score: 7, total: 10 };
  expect(parseEventKey(eventKey(event, "abc"))).toEqual(event);
  expect(parseEventKey("events/2027-01/rubbish")).toBeNull();
  expect(monthsBetween(Date.parse("2026-12-31T00:00:00Z"), Date.parse("2027-02-01T00:00:00Z"))).toEqual(["2026-12", "2027-01", "2027-02"]);
});
test("dashboard totals match a known set of activity", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  const at = (value: string) => Date.parse(value);
  const report = buildReport([
    { type: "test", at: at("2027-01-10T05:00:00Z"), subject: "ms-office", score: 5, total: 10 },
    { type: "test", at: at("2027-01-09T05:00:00Z"), subject: "full-forms", score: 9, total: 10 },
    { type: "pdf", at: at("2027-01-09T20:00:00Z"), subject: "a", score: 0, total: 0 }, // 01:30 on the 10th in India
    { type: "pdf", at: at("2027-01-01T05:00:00Z"), subject: "a", score: 0, total: 0 }, // the week before
    { type: "enquiry", at: at("2026-11-01T05:00:00Z"), subject: "site", score: 0, total: 0 }, // too old
  ], 7, now);
  expect(report.current).toEqual({ pdf: 1, enquiry: 0, test: 2, averageScore: 70 });
  expect(report.previous).toEqual({ pdf: 1, enquiry: 0, test: 0, averageScore: null });
  expect(report.daily).toHaveLength(7);
  expect(report.daily.at(-1)).toEqual({ day: "2027-01-10", pdf: 1, enquiry: 0, test: 1 });
  expect(report.topics.map((topic) => topic.slug)).toEqual(["ms-office", "full-forms"]);
  expect(report.dailyBefore.filter((entry) => entry.pdf)).toEqual([{ day: "2027-01-01", pdf: 1, enquiry: 0, test: 0 }]);
  expect(report.scores).toEqual([0, 0, 1, 0, 1]);
  expect(report.week[6]).toEqual([1, 0, 0, 1, 0, 0, 0, 0]); // Sunday the 10th: 01:30 and 10:30 in India
  expect(report.week.flat().reduce((sum, value) => sum + value)).toBe(3);
});

test("starter content is valid and complete", () => {
  for (const question of questions) expect(questionInput.safeParse(question).error, question.id).toBeUndefined();
  for (const slug of topicSlugs) expect(questions.filter((question) => question.topic === slug)).toHaveLength(20);
  expect(new Set(questions.map((question) => question.id)).size).toBe(100);
  expect(new Set(questions.map((question) => question.text)).size).toBe(100);
  expect(resources).toHaveLength(1);
  for (const notice of notices) expect(slugify(notice.slug)).toBe(notice.slug);
});

test("chart lines never show more or less than the numbers behind them", () => {
  const heights = smoothLine([0, 0, 9, 0, 3, 3, 1], 12).match(/-?[\d.]+/g)!.map(Number).filter((_, index) => index % 2); // x, y, x, y
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(25); // 9 of 12
  expect(Math.max(...heights)).toBeLessThanOrEqual(100);
  expect([0, 4, 5, 7, 10, 11, 37, 120, 121].map(niceMax)).toEqual([4, 4, 6, 8, 10, 12, 40, 120, 160]);
  expect(condense(new Array(90).fill(1), 12)).toEqual(new Array(11).fill(8));
  expect(condense([1, 2, 3], 12)).toEqual([1, 2, 3]);
});

test("choosing part of a chart finds exactly what is behind it", () => {
  const at = Date.parse("2027-01-09T20:00:00Z"); // Sunday the 10th, 01:30 in India
  const events: ActivityEvent[] = [{ type: "pdf", at, subject: "guide", score: 0, total: 0 }, { type: "pdf", at: at - 86_400_000, subject: "guide", score: 0, total: 0 }, { type: "test", at, subject: "ms-office", score: 9, total: 10 }, { type: "enquiry", at, subject: "site", score: 0, total: 0 }];
  const person = (id: string, change: Partial<Person>): Person => ({ id, kind: "enquiry", name: id, phone: "+919000000001", course: "DCA", createdAt: new Date(at).toISOString(), status: "new", ...change });
  const people = [person("a", {}), person("b", { kind: "pdf", resourceTitle: "Study Guide", course: "CCC", status: "closed" })];
  const look = (filter: Omit<Parameters<typeof drill>[0], "title">) => { const found = drill({ title: "", ...filter }, events, people, () => "Study Guide"); return [found.people.map((item) => item.id).join(""), found.pdfs, found.enquiries, found.tests.length, found.unnamed]; };
  expect(look({ day: "2027-01-10" })).toEqual(["ab", 1, 1, 1, 0]);
  expect(look({ day: "2027-01-09" })).toEqual(["", 1, 0, 0, 1]);
  expect(look({ slot: [6, 0] })).toEqual(["ab", 1, 1, 1, 0]);
  expect(look({ type: "pdf", subject: "guide" })).toEqual(["b", 2, 0, 0, 1]);
  expect(look({ type: "test", band: 4 })).toEqual(["", 0, 0, 1, 0]);
  expect(look({ type: "test", band: 0 })).toEqual(["", 0, 0, 0, 0]);
  expect(look({ course: "DCA" })).toEqual(["a", 0, 0, 0, 0]);
  expect(look({ status: "closed" })).toEqual(["b", 0, 0, 0, 0]);
});

test("every course page has all its words", () => {
  for (const course of courses) for (const topic of course.topics) expect(topicNotes[topic], `${course.name}: ${topic}`).toBeTruthy();
  for (const goal of goals) for (const name of goal.courses) expect(courses.some((course) => course.name === name), name).toBe(true);
  expect(new Set(courses.map((course) => course.slug)).size).toBe(courses.length);
});

test("logs keep the problem and drop what a visitor typed", () => {
  expect(scrub("Bad value  asha.k@mail.in, +91 98765-43210 at https://x.in/a?token=abcdef")).toBe("Bad value [email], [number] at https://x.in/a?…");
  expect(scrub(`key ${"a1".repeat(20)}`)).toBe("key [hidden]");
  expect(scrub("EmailJS did not send an email (412): Gmail_API: Invalid grant")).toBe("EmailJS did not send an email (412): Gmail_API: Invalid grant");
  const entry = (at: string, message: string) => ({ id: at, at, area: "email" as const, message });
  const groups = groupProblems([entry("2026-12-25T03", "a"), entry("2026-12-25T02", "b"), entry("2026-12-25T01", "a")]);
  expect(groups.map(({ message, times, at, first }) => [message, times, at, first])).toEqual([["a", 2, "2026-12-25T03", "2026-12-25T01"], ["b", 1, "2026-12-25T02", "2026-12-25T02"]]);
  const at = (iso: string) => Date.parse(iso), day = "2026-12-25T0", seen = (state: "acknowledged" | "fixed", hour: number) => groupProblems([entry(`${day}3:00:00Z`, "a"), entry(`${day}1:00:00Z`, "a")], { "email|a": { state, at: at(`${day}${hour}:00:00Z`) } })[0]!;
  expect(seen("fixed", 4)).toMatchObject({ state: "fixed", back: false });
  expect(seen("fixed", 2)).toMatchObject({ state: "new", back: true }); // It happened again after it was marked as fixed.
  expect(seen("acknowledged", 2)).toMatchObject({ state: "acknowledged", times: 2 });
  for (const area of Object.keys(areas) as Area[]) expect(adviceFor({ area, message: "anything" }).length, area).toBeGreaterThan(20);
  expect(adviceFor({ area: "email", message: "(412): Gmail_API: Invalid grant" })).toContain("reconnect");
});
