"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase/client";
import { toast } from "@/lib/toast";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => null);
    if (firebaseConfigured) await firebaseAuth().signOut().catch(() => null);
    toast.success("You're logged out", "login");
    router.replace("/");
    router.refresh();
  }
  return (
    <button type="button" onClick={logout} disabled={busy} className="btn-outline !py-2">
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
