import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Free computer MCQ practice at New Tech";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Free computer MCQ practice", "Answers and short reasons. No sign-up."); }
