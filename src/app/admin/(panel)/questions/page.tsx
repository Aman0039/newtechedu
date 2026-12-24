import { QuestionsManager } from "@/components/admin/questions-manager";
import { questionsDoc } from "@/features/content";
import { topicSlugs } from "@/features/topics";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Questions" };
export default async function QuestionsPage() {
  await requireAdmin();
  return <QuestionsManager questions={(await Promise.all(topicSlugs.map((slug) => questionsDoc(slug).fresh()))).flat()} />;
}
