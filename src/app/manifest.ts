import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ankur Fulzele — Ship SaaS on vibes.",
    short_name: "Ankur Fulzele",
    description:
      "Interactive studio of Ankur Fulzele (ankurfulzele.in) and the SaaS Vibes newsletter.",
    start_url: "/",
    display: "standalone",
    background_color: "#0E1B2A",
    theme_color: "#0E1B2A",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
