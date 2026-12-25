import "server-only";
import { unstable_cache } from "next/cache";
import courseSeed from "@content/seed/courses.json";
import noticeSeed from "@content/seed/notices.json";
import profileSeed from "@content/seed/profile.json";
import questionSeed from "@content/seed/questions.json";
import resourceSeed from "@content/seed/resources.json";
import { readDoc, updateDoc } from "@/lib/storage";
import type { Notice, Profile, Question, Resource } from "@/lib/schemas";
import { publicCourses, type CourseBook } from "./courses";
import type { TopicSlug } from "./topics";

/** One editable document: always-fresh reads for the admin, cached reads for the public. */
function document<T>(key: string, seed: T) {
  return {
    tag: key,
    fresh: async () => (await readDoc(key, seed)).data,
    cached: unstable_cache(async () => (await readDoc(key, seed)).data, [key], { tags: [key], revalidate: 3600 }),
    update: (change: (current: T) => T) => updateDoc(key, seed, change),
  };
}

export const noticesDoc = document<Notice[]>("content/notices.json", noticeSeed as Notice[]);
export const resourcesDoc = document<Resource[]>("content/resources.json", resourceSeed as Resource[]);
export const coursesDoc = document<CourseBook>("content/courses.json", courseSeed as CourseBook);
export const profileDoc = document<Profile>("content/profile.json", profileSeed);
export const questionsDoc = (topic: TopicSlug) =>
  document<Question[]>(`content/questions/${topic}.json`, (questionSeed as Question[]).filter((question) => question.topic === topic));

const newestFirst = (a: Notice, b: Notice) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt);

export const getPublicNotices = async () => (await noticesDoc.cached()).filter((item) => item.status === "published").sort(newestFirst);
export const getPublicResources = async () => (await resourcesDoc.cached()).filter((item) => item.status === "published");
export const getPublicQuestions = async (topic: TopicSlug) => (await questionsDoc(topic).cached()).filter((item) => item.status === "published");
export const getPublicCourses = async () => publicCourses(await coursesDoc.cached());
export const getProfile = () => profileDoc.cached();
