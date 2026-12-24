import type { Metadata, Viewport } from "next";
import { Mukta, Quicksand } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/features/site";
import "./globals.css";

const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", display: "swap" });
const mukta = Mukta({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mukta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.fullName} | ADCA, DCA, Tally & GST courses`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.fullName, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#1c1917" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${quicksand.variable} ${mukta.variable}`}>
      <body>{children}{process.env.VERCEL && <Analytics />}</body>
    </html>
  );
}
