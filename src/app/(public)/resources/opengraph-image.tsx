import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Free computer study guide from New Tech";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Free computer study guide", "One PDF in simple English for beginners"); }
