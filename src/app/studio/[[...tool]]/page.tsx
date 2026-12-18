import type { Metadata } from "next";
import Studio from "./Studio";

export { viewport } from "next-sanity/studio";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: { absolute: "TARA METAL Studio" },
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

export default function StudioPage() {
  return <Studio />;
}
