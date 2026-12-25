import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";

/** Longer than any page should take to build. */
const SETTLED = 8000;

/**
 * Shows a saved change on the website. A page that was being built while the change was saved can be stored
 * with the old content and look new, for up to an hour. So the content is refreshed again once such a page has finished.
 */
export function refresh(tag: string) {
  updateTag(tag);
  after(async () => {
    await new Promise((done) => setTimeout(done, SETTLED));
    revalidateTag(tag, { expire: 0 });
  });
}
