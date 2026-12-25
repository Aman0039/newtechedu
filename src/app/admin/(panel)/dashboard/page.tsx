import Link from "next/link";
import { ArrowRight, ClipboardCheck, Download, FileDown, Gauge, MessageCircle, Phone, ScrollText, UserRound } from "lucide-react";
import { DrillButton, DrillDown } from "@/components/admin/drill";
import { Card, CompactBars, Meter, Quiet, RankedBars, rowClass, Scores, Spark, Tile } from "@/components/admin/dashboard-parts";
import { Donut } from "@/components/admin/donut";
import { AdminHeader } from "@/components/admin/parts";
import { TrendChart } from "@/components/admin/trend-chart";
import { WeekMap } from "@/components/admin/week-map";
import { Button } from "@/components/ui/button";
import { buildReport } from "@/features/analytics";
import { coursesDoc, resourcesDoc } from "@/features/content";
import { stageOf, stages, tally } from "@/features/drill";
import { readEvents } from "@/features/events";
import { getLeadsSince, getRecentLeads } from "@/features/leads";
import { countNewProblems } from "@/features/logs";
import { topics } from "@/features/topics";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };
const RANGES = [7, 30, 90];

const against = (now: number, before: number, days: number) => (now === before ? `Same as the ${days} days before` : `${Math.abs(now - before)} ${now > before ? "more" : "fewer"} than the ${days} days before`);
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => [...part][0]).join("").toUpperCase();

export default async function DashboardPage({ searchParams }: PageProps<"/admin/dashboard">) {
  await requireAdmin();
  const asked = Number((await searchParams).days);
  const days = RANGES.includes(asked) ? asked : 30;
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server, so "now" is the request time
  const now = Date.now();
  const report = buildReport(await readEvents(now - (days * 2 + 1) * 86_400_000, now + 1000), days, now);
  const [leads, newest, resources, book, problems] = await Promise.all([getLeadsSince(report.from), getRecentLeads(5), resourcesDoc.fresh(), coursesDoc.fresh(), countNewProblems(now, 7).catch(() => 0)]);
  const { current, previous, daily } = report;
  const score = current.averageScore, before = previous.averageScore;
  const waiting = leads.filter((lead) => lead.status === "new").length;
  const wanted = tally(leads, (lead) => lead.course);
  // Courses and topics nobody chose are shown as well: a zero is worth knowing.
  const courses = [...wanted, ...book.courses.map((course) => course.name).filter((name) => !wanted.some((row) => row.name === name)).map((name) => ({ name, count: 0 }))].map((row) => ({ ...row, filter: { title: `Contacts for ${row.name}`, course: row.name } }));
  const untested = topics.filter((topic) => !report.topics.some((item) => item.slug === topic.slug));
  const scored = [...report.topics.map((item) => ({ ...item, title: topics.find((topic) => topic.slug === item.slug)?.title ?? item.slug })), ...untested.map(({ slug, title }) => ({ slug, title, tests: 0, average: 0 }))];
  const counts = [
    { key: "pdf", label: "PDF requests", icon: FileDown }, { key: "enquiry", label: "Admission enquiries", icon: MessageCircle }, { key: "test", label: "Tests completed", icon: ClipboardCheck },
  ] as const;
  const period = `${formatDate(new Date(report.from).toISOString())} to ${formatDate(new Date(now).toISOString())}`;
  const people = leads.map(({ id, kind, name, phone, course, resourceTitle, createdAt, status }) => ({ id, kind, name, phone, course, resourceTitle, createdAt, status }));
  const titles = Object.fromEntries(resources.map((item) => [item.id, item.title]));
  return (
    <DrillDown events={report.events} people={people} pdfs={titles} period={period}>
      <AdminHeader title="Dashboard"><nav aria-label="Period" className="flex gap-1 rounded-xl bg-secondary p-1">{RANGES.map((range) => <Link key={range} href={`/admin/dashboard?days=${range}`} scroll={false} aria-current={range === days ? "true" : undefined} className="flex min-h-10 items-center rounded-lg px-4 font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=true]:bg-card aria-[current=true]:text-foreground aria-[current=true]:shadow-xs">{range} days</Link>)}</nav></AdminHeader>
      <p className="-mt-3 mb-6 text-muted-foreground lg:-mt-5">{period}. Choose any part of a chart to see what is behind it.</p>
      {problems > 0 && <p className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl border-2 border-notice p-4"><span><strong>Something went wrong on the website.</strong> {problems === 1 ? "1 new problem" : `${problems} new problems`} in the last 7 days.</span><Link href="/admin/logs" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">See the logs<ArrowRight className="size-4" aria-hidden="true" /></Link></p>}

      <dl className="grid gap-3 min-[340px]:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {counts.map(({ key, label, icon }) => <Tile key={key} filter={{ title: label, type: key }} icon={icon} label={label} value={current[key]} colour={`var(--series-${key})`} change={current[key] - previous[key]} note={against(current[key], previous[key], days)}><Spark id={`spark-${key}`} colour={`var(--series-${key})`} values={daily.map((entry) => entry[key])} /></Tile>)}
        <Tile filter={{ title: "Test scores", type: "test" }} icon={Gauge} label="Average test score" value={score} suffix="%" colour="var(--series-test)" change={score === null || before === null ? null : score - before} note={score === null ? "No tests in this period" : before === null ? `No tests in the ${days} days before` : `Was ${before}% in the ${days} days before`}><Meter value={score ?? 0} colour="var(--series-test)" /></Tile>
      </dl>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Activity day by day" className="lg:col-span-2"><TrendChart daily={daily} before={report.dailyBefore} /></Card>
        <Card title="Follow-up" note="Contacts from this period" className="lg:max-xl:col-span-2">
          <Donut unit={["contact", "contacts"]} parts={stages.map(({ status, name, colour }) => ({ name, colour, filter: { title: name, status }, value: leads.filter((lead) => lead.status === status).length }))} />
          {waiting > 0 && <div className="mt-auto pt-5"><Button asChild className="h-auto min-h-11 w-full whitespace-normal py-2"><Link href="/admin/leads?status=new"><Phone />{waiting === 1 ? "Call 1 waiting contact" : `Call ${waiting} waiting contacts`}</Link></Button></div>}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card title="Courses people ask about" note="From enquiries and PDF requests"><CompactBars rows={courses} /></Card>
        <Card title="Busiest times"><WeekMap week={report.week} /></Card>
        <Card title="Test scores" note="How many tests ended in each score range">{score === null ? <Quiet>Scores will appear here after the first practice test.</Quiet> : <Scores average={score} bands={report.scores} />}</Card>
        <Card title="Average score by topic" note="The hardest topic comes first"><ul className="mt-4 grid gap-1">{scored.map((topic, index) => <li key={topic.slug}><DrillButton filter={{ title: topic.title, type: "test", subject: topic.slug }} className={rowClass}><span className="mb-1.5 flex items-baseline justify-between gap-4"><span>{topic.title} <span className="text-sm text-muted-foreground">{topic.tests === 0 ? "" : `${topic.tests} ${topic.tests === 1 ? "test" : "tests"}`}</span></span>{topic.tests ? <strong className="tabular-nums">{topic.average}%</strong> : <span className="text-sm text-muted-foreground">No tests</span>}</span><Meter value={topic.average} colour="var(--series-test)" index={index} /></DrillButton></li>)}</ul></Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Newest contacts" className="lg:max-xl:col-span-2 xl:col-span-2" action={<Link href="/admin/leads" className="flex items-center gap-1.5 py-1 font-semibold text-primary underline-offset-4 hover:underline">See all contacts<ArrowRight className="size-4" aria-hidden="true" /></Link>}>
          {newest.length ? <ul className="mt-3 divide-y">{newest.map((lead) => (
            <li key={lead.id} className="flex items-center gap-4 py-3">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-foreground max-sm:hidden">{initials(lead.name)}</span>
              <span className="min-w-0 flex-1"><strong className="block [overflow-wrap:anywhere]">{lead.name}</strong><span className="block leading-snug text-muted-foreground">{lead.kind === "pdf" ? `Asked for ${lead.resourceTitle}` : `Enquired about ${lead.course}`}</span><time dateTime={lead.createdAt} className="text-sm text-muted-foreground sm:hidden">{formatDateTime(lead.createdAt)}</time></span>
              <span className="text-right text-sm max-sm:hidden"><span className="flex items-center justify-end gap-2 font-semibold"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: `var(--stage-${lead.status})` }} />{stageOf(lead.status).name}</span><span className="text-muted-foreground">{formatDateTime(lead.createdAt)}</span></span>
              <Button asChild variant="outline" size="icon" className="size-11 shrink-0 rounded-full"><a href={`tel:${lead.phone}`} aria-label={`Call ${lead.name}`}><Phone /></a></Button>
            </li>))}</ul> : <Quiet>New enquiries and PDF requests will appear here.</Quiet>}
        </Card>
        <div className="grid content-start gap-5 lg:max-xl:col-span-2 xl:grid-rows-[1fr_auto]"><Card title="Most requested PDFs">{report.topPdfs.length ? <RankedBars rows={report.topPdfs.map((pdf) => ({ name: titles[pdf.id] ?? "Deleted PDF", count: pdf.count, filter: { title: titles[pdf.id] ?? "Deleted PDF", type: "pdf" as const, subject: pdf.id } }))} /> : <Quiet>Requests will appear here after the first download.</Quiet>}</Card>
          <Card title="Keep a copy" note="A backup holds all content and contacts."><Button asChild variant="outline" className="mt-4 w-full"><a href="/api/admin/backup"><Download />Download a backup</a></Button><Button asChild variant="outline" className="mt-3 w-full lg:hidden"><Link href="/admin/profile"><UserRound />Edit the profile</Link></Button><Button asChild variant="outline" className="mt-3 w-full lg:hidden"><Link href="/admin/logs"><ScrollText />Open the logs</Link></Button><p className="mt-4 text-sm text-muted-foreground">Page visits are counted by Vercel. You find them in your Vercel project under Analytics.</p></Card></div>
      </div>
    </DrillDown>
  );
}
