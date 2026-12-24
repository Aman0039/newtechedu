import { courses, getCourse } from "@/features/courses";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "A computer course at New Tech, Daudnagar";
export const size = shareSize;
export const contentType = "image/png";
export const generateStaticParams = () => courses.map(({ slug }) => ({ slug }));
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const course = getCourse((await params).slug);
  return course ? shareImage(`${course.name} course in Daudnagar`, `${course.duration}. ${course.short}.`) : shareImage("Computer courses in Daudnagar");
}
