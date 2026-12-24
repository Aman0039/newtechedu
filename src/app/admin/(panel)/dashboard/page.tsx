import Link from "next/link";
import { ActivityChart } from "@/components/admin/activity-chart";
import { AdminHeader } from "@/components/admin/parts";
import { CountUp } from "@/components/motion/count-up";
import { buildReport } from "@/features/analytics";
import { resourcesDoc } from "@/features/content";
import { readEvents } from "@/features/events";
import { getRecentLeads } from "@/features/leads";
import { getTopic } from "@/features/topics";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };
const RANGES = [7, 30, 90];

function change(now: number, before: number, days: number) {
  if (now === before) return `Same as the ${days} days before`;
  return `${Math.abs(now - before)} ${now > before ? "more" : "fewer"} than the ${days} days before`;
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin/dashboard">) {
  await requireAdmin();
  const asked = Number((await searchParams).days);
  const days = RANGES.includes(asked) ? asked : 30;
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server, so "now" is the request time
  const now = Date.now();
  const [events, leads, resources] = await Promise.all([readEvents(now - (days * 2 + 1) * 86_400_000, now + 1000), getRecentLeads(5), resourcesDoc.fresh()]);
  const report = buildReport(events, days, now);
  const { current, previous } = report;
  const tiles = [
    { label: "PDF requests", value: current.pdf, note: change(current.pdf, previous.pdf, days) },
    { label: "Admission enquiries", value: current.enquiry, note: change(current.enquiry, previous.enquiry, days) },
    { label: "Tests completed", value: current.test, note: change(current.test, previous.test, days) },
    { label: "Average test score", value: current.averageScore, suffix: "%", note: current.averageScore === null ? "No tests in this period" : previous.averageScore === null ? `No tests in the ${days} days before` : `Was ${previous.averageScore}% in the ${days} days before` },
  ];
  const topPdf = report.topPdfs[0]?.count ?? 1;
  return (
    <>
      <AdminHeader title="Dashboard"><nav aria-label="Period" className="flex gap-1 rounded-lg bg-secondary p-1">{RANGES.map((range) => <Link key={range} href={`/admin/dashboard?days=${range}`} aria-current={range === days ? "true" : undefined} className="flex min-h-10 items-center rounded-md px-4 font-semibold text-muted-foreground aria-[current=true]:bg-card aria-[current=true]:text-foreground aria-[current=true]:shadow-xs">{range} days</Link>)}</nav></AdminHeader>
      <dl className="mb-5 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">{tiles.map((tile) => <div key={tile.label} className="bg-card p-5"><dt className="font-semibold text-muted-foreground">{tile.label}</dt><dd><span className="mt-1 block font-display text-4xl font-bold">{tile.value === null ? "None yet" : <CountUp value={tile.value} suffix={tile.suffix} />}</span><span className="mt-1 block text-sm text-muted-foreground">{tile.note}</span></dd></div>)}</dl>
      <ActivityChart daily={report.daily} />
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 sm:p-6"><h2 className="text-xl">Most requested PDFs</h2>{report.topPdfs.length ? <ol className="mt-4 grid gap-4">{report.topPdfs.map((pdf) => <li key={pdf.id}><span className="flex justify-between gap-4"><span>{resources.find((item) => item.id === pdf.id)?.title ?? "Deleted PDF"}</span><strong className="tabular-nums">{pdf.count}</strong></span><span aria-hidden="true" className="mt-1.5 block h-2 rounded-r-[4px] bg-chart" style={{ width: `${(pdf.count / topPdf) * 100}%` }} /></li>)}</ol> : <p className="mt-3 text-muted-foreground">Requests will appear here after the first download.</p>}</section>
        <section className="rounded-xl border bg-card p-5 sm:p-6"><h2 className="text-xl">Topics students find hardest</h2>{report.topics.length ? <table className="mt-3 w-full text-left"><thead className="text-sm text-muted-foreground"><tr><th className="py-2 font-semibold">Topic</th><th className="py-2 text-right font-semibold">Tests</th><th className="py-2 text-right font-semibold">Average score</th></tr></thead><tbody className="tabular-nums">{report.topics.map((topic) => <tr key={topic.slug} className="border-t"><td className="py-2.5">{getTopic(topic.slug)?.title ?? topic.slug}</td><td className="text-right">{topic.tests}</td><td className="text-right font-semibold">{topic.average}%</td></tr>)}</tbody></table> : <p className="mt-3 text-muted-foreground">Scores will appear here after the first practice test.</p>}</section>
      </div>
      <section className="mt-5 rounded-xl border bg-card p-5 sm:p-6"><div className="flex items-center justify-between gap-4"><h2 className="text-xl">Newest contacts</h2><Link href="/admin/leads" className="py-2 font-semibold text-primary underline-offset-4 hover:underline">See all contacts</Link></div>{leads.length ? <ul className="mt-2 divide-y">{leads.map((lead) => <li key={lead.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3"><span><strong>{lead.name}</strong> <span className="text-muted-foreground">{lead.kind === "pdf" ? `asked for ${lead.resourceTitle}` : `enquired about ${lead.course}`}</span></span><time dateTime={lead.createdAt} className="text-muted-foreground">{formatDateTime(lead.createdAt)}</time></li>)}</ul> : <p className="mt-3 text-muted-foreground">New enquiries and PDF requests will appear here.</p>}</section>
      <p className="mt-6 text-muted-foreground">Page visits are shown in your Vercel project under Analytics. <a href="/api/admin/backup" className="font-semibold text-primary underline underline-offset-4">Download a backup</a> of all content and contacts.</p>
    </>
  );
}
