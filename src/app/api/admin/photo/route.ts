import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { messageOf, recordProblem } from "@/features/logs";
import { isAdmin } from "@/lib/auth";
import { COURSE_PHOTO, MAX_PHOTO_BYTES, PHOTO } from "@/lib/constants";
import { isSameOrigin } from "@/lib/request";
import { getStore } from "@/lib/storage";

export async function POST(request: Request) {
  if (!isSameOrigin(request) || !(await isAdmin())) return Response.json({ error: "Sign in first" }, { status: 401 });
  const input = Buffer.from(await request.arrayBuffer());
  if (!input.length || input.length > MAX_PHOTO_BYTES) return Response.json({ error: "Choose a photo of 4 MB or less." }, { status: 400 });
  const shape = new URL(request.url).searchParams.get("for") === "course" ? COURSE_PHOTO : PHOTO;
  let photo: Buffer;
  try {
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    if (!["jpeg", "png", "webp"].includes((await image.metadata()).format ?? "")) throw new Error("format");
    // Re-encoding also drops hidden details such as the location the photo was taken.
    photo = await image.rotate().resize(shape.width, shape.height, { fit: "cover" }).webp({ quality: 86 }).toBuffer();
  } catch {
    return Response.json({ error: "This file is not a photo we can read. Use JPG, PNG or WebP." }, { status: 400 });
  }
  const id = randomUUID();
  try {
    await getStore().write(`files/images/${id}.webp`, photo);
  } catch (error) {
    await recordProblem({ area: "admin", message: `A photo could not be saved: ${messageOf(error)}` });
    return Response.json({ error: error instanceof Error ? error.message : "The photo could not be saved." }, { status: 503 });
  }
  return Response.json({ photo: `/media/${id}.webp` });
}
