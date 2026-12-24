import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Computer courses at New Tech, Daudnagar";
export const size = shareSize;
export const contentType = "image/png";
export default function Image() { return shareImage("Choose a course that fits your goal", "ADCA+, DCA, Tally & GST, DTP, CCC, MS Office and Typing"); }
