import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Notices from New Tech, Daudnagar";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Notices", "Batches, holidays and exam news"); }
