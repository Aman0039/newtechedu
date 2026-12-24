import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "New Tech Computer Education Center: learn computers by using them";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Learn computers by using them."); }
