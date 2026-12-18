"use client";

import { usePathname } from "next/navigation";

/** Keeps the public header, footer and WhatsApp button off the /admin and /studio screens. */
export default function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inAdmin = ["/admin", "/studio"].some((base) => pathname === base || pathname.startsWith(`${base}/`));
  return inAdmin ? null : <>{children}</>;
}
