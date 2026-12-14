import type { MetadataRoute } from "next";
import { WELCOME } from "@/content/app";

/* The web app manifest, so the site can be added to a home screen: this is
   opened at six in the morning, and the icon is how. It opens standalone on
   the Snan tab, in the paper colours; the night edition is a class, not a
   second manifest. `source=home` marks a launch from the icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Snanify",
    short_name: "Snanify",
    description: WELCOME.en.lines[0],
    start_url: "/?source=home",
    scope: "/",
    display: "standalone",
    background_color: "#f2ead9",
    theme_color: "#f2ead9",
    lang: "en",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
