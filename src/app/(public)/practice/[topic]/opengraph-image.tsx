import { getTopic, topics } from "@/features/topics";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Free computer MCQ practice at New Tech";
export const size = shareSize;
export const contentType = "image/png";
export const generateStaticParams = () => topics.map(({ slug }) => ({ topic: slug }));
export default async function Image({ params }: { params: Promise<{ topic: string }> }) {
  const topic = getTopic((await params).topic);
  return shareImage(`${topic?.title ?? "Computer"} MCQ practice`, "Free, with answers and short reasons");
}
