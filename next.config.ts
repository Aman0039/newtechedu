import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://api.emailjs.com https://vercel.com https://*.blob.vercel-storage.com${dev ? " ws:" : ""}`,
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  images: { minimumCacheTTL: 604_800, localPatterns: [{ pathname: "/images/**", search: "" }, { pathname: "/media/**", search: "" }, { pathname: "/certificate-sample.svg", search: "" }] },
  outputFileTracingIncludes: { "/api/**": ["./content/pdfs/*.pdf"] },
  headers: async () => [
  // Pictures keep their address when they change, so browsers may keep them for a week and not longer.
  ...["/images/:path*", "/art/:path*", "/certificate-sample.svg"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] })),
  {
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
};
export default nextConfig;
