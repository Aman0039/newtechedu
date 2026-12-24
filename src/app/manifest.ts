import type { MetadataRoute } from "next";
import { site } from "@/features/site";

export default function manifest(): MetadataRoute.Manifest {
  return { name: site.fullName, short_name: site.name, description: site.description, start_url: "/", display: "minimal-ui", background_color: "#1c1917", theme_color: "#1c1917", icons: [192, 512].map((size) => ({ src: `/icons/${size}.png`, sizes: `${size}x${size}`, type: "image/png" })) };
}
