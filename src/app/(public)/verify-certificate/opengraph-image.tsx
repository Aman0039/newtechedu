import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Verify a New Tech certificate";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Verify a certificate", "Check a certificate number online"); }
