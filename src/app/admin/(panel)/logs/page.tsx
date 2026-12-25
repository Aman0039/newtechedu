import { after } from "next/server";
import { LogsManager } from "@/components/admin/logs-manager";
import { getMarks, getProblems, removeProblems } from "@/features/logs";
import { adviceFor, groupProblems } from "@/features/problems";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Logs" };
export default async function LogsPage() {
  await requireAdmin();
  // eslint-disable-next-line react-hooks/purity -- rendered per request on the server
  const now = Date.now();
  const [{ problems, expired }, marks] = await Promise.all([getProblems(now), getMarks()]);
  if (expired.length) after(() => removeProblems(expired));
  return <LogsManager readAt={now} groups={groupProblems(problems, marks).map((group) => ({ ...group, advice: adviceFor(group) }))} />;
}
