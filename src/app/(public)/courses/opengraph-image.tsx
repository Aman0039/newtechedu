import { getPublicCourses } from "@/features/content";
import { named } from "@/features/courses";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Computer courses at New Tech, Daudnagar";
export const size = shareSize;
export const contentType = "image/png";
export default async function Image() { return shareImage("Choose a course that fits your goal", named(await getPublicCourses(), 60)); }
