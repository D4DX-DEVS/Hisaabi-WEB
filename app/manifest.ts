import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hisaabi",
    short_name: "Hisaabi",
    description: "Your all-in-one Muslim companion",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a2a1c",
    theme_color: "#0a2a1c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
