import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Touchline",
    short_name: "Touchline",
    description: "Live football scores, fixtures, tables and stats.",
    start_url: "/",
    display: "standalone",
    background_color: "#101215",
    theme_color: "#101215",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
