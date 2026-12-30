"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import { api } from "../client";
import { ui } from "../ui";

export default function LoginForm() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await api("POST", "/api/admin/login", { password });
    if (res.ok) {
      toast.afterReload("success", "You're logged in");
      window.location.href = "/admin"; // full reload so the page picks up the new login
      return;
    }
    setError(res.error);
    toast.error(res.error, "login");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div>
        <label htmlFor="password" className={ui.label}>
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={ui.input}
        />
      </div>
      {error && <p className={ui.error}>{error}</p>}
      <button type="submit" disabled={busy || !password} className={`${ui.btn} w-full`}>
        {busy ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
