import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TARA METAL — Wholesale Brass, Copper & Kansa, Pune",
    short_name: "TARA METAL",
    description: "Wholesale brass, copper & kansa cookware, kitchenware, idols and pooja items from Guruwar Peth, Pune.",
    start_url: "/",
    display: "standalone",
    background_color: "#FEF5E9",
    theme_color: "#FEF5E9",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
