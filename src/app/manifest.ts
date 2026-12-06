import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tara Metals — Wholesale Brass, Copper & Kansa, Pune",
    short_name: "Tara Metals",
    description: "Wholesale brass, copper & kansa cookware, kitchenware, idols and pooja items from Guruwar Peth, Pune.",
    start_url: "/",
    display: "standalone",
    background_color: "#FEF5E9",
    theme_color: "#FEF5E9",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
