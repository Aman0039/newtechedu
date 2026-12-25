import { CoursesManager } from "@/components/admin/courses-manager";
import { coursesDoc } from "@/features/content";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Courses" };
export default async function CoursesPage() {
  await requireAdmin();
  return <CoursesManager book={await coursesDoc.fresh()} />;
}
