"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ConfirmationResult, RecaptchaVerifier as Verifier, User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase/client";
import { toast } from "@/lib/toast";
import { PhoneIcon } from "../Icons";

/** Firebase error codes → what the buyer should do. */
function message(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  const map: Record<string, string> = {
    "auth/invalid-phone-number": "Please check the mobile number.",
    "auth/missing-phone-number": "Please type your mobile number.",
    "auth/too-many-requests": "Too many tries. Please wait a few minutes and try again.",
    "auth/quota-exceeded": "We can't send more OTPs right now. Please try again later or log in with Google.",
    "auth/invalid-verification-code": "That OTP is not right. Please check it and try again.",
    "auth/code-expired": "That OTP has expired. Please ask for a new one.",
    "auth/popup-closed-by-user": "The Google window was closed. Please try again.",
    "auth/cancelled-popup-request": "",
    "auth/popup-blocked": "Your browser blocked the Google window. Please allow pop-ups for this site and try again.",
    "auth/network-request-failed": "No internet connection. Please check it and try again.",
    "auth/operation-not-allowed": "This login method isn't switched on yet. Please use the other one, or contact us on WhatsApp.",
    "auth/unauthorized-domain": "Login isn't set up for this website address yet. Please contact us on WhatsApp.",
    "auth/billing-not-enabled": "Phone login isn't set up yet. Please log in with Google.",
  };
  return code in map ? map[code] : "Login failed. Please try again.";
}

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" />
  </svg>
);

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState<"" | "google" | "send" | "verify" | "session">("");
  const [error, setError] = useState("");
  const verifier = useRef<Verifier | null>(null);

  useEffect(() => () => verifier.current?.clear(), []);

  /** Shown under the form as well, so it stays readable after the message in the corner is gone. */
  function fail(text: string) {
    setError(text);
    toast.error(text, "login");
  }

  if (!firebaseConfigured) {
    return <p className="rounded-xl border border-amber-500/40 bg-amber-500/15 p-4 text-amber-950">Login isn&apos;t switched on yet. Please send your order on WhatsApp for now.</p>;
  }

  /** Swaps the Firebase login for this website's session cookie, then goes back to where the buyer was. */
  async function finish(user: User) {
    setBusy("session");
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: await user.getIdToken() }),
    }).catch(() => null);
    if (!res?.ok) {
      setBusy("");
      const data = await res?.json().catch(() => ({}));
      return fail(data?.error || "Login failed. Please try again.");
    }
    toast.success("You're logged in", "login");
    router.replace(next);
    router.refresh();
  }

  async function google() {
    setError("");
    setBusy("google");
    try {
      const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
      const result = await signInWithPopup(firebaseAuth(), new GoogleAuthProvider());
      await finish(result.user);
    } catch (e) {
      setBusy("");
      fail(message(e));
    }
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) return fail("Please type a 10-digit mobile number.");
    setBusy("send");
    try {
      const { RecaptchaVerifier, signInWithPhoneNumber } = await import("firebase/auth");
      const auth = firebaseAuth();
      verifier.current ??= new RecaptchaVerifier(auth, "recaptcha-box", { size: "invisible" });
      setSent(await signInWithPhoneNumber(auth, `+91${digits}`, verifier.current));
      setCode("");
      toast.success(`OTP sent to +91 ${digits}`, "login");
    } catch (err) {
      fail(message(err));
      // A used reCAPTCHA can't be reused: start fresh next time.
      verifier.current?.clear();
      verifier.current = null;
    } finally {
      setBusy("");
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) return;
    setError("");
    if (!/^\d{6}$/.test(code)) return fail("Please type the 6-digit OTP.");
    setBusy("verify");
    try {
      const result = await sent.confirm(code);
      await finish(result.user);
    } catch (err) {
      setBusy("");
      fail(message(err));
    }
  }

  return (
    <div className="card mx-auto max-w-md p-6 sm:p-8">
      <button type="button" onClick={google} disabled={!!busy} className="btn-outline w-full !normal-case !tracking-normal !text-base">
        <GoogleLogo /> {busy === "google" ? "Opening Google…" : "Continue with Google"}
      </button>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-burgundy/70">
        <span className="h-px flex-1 bg-burgundy/15" /> or <span className="h-px flex-1 bg-burgundy/15" />
      </div>

      {!sent ? (
        <form onSubmit={sendOtp} noValidate>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">
            Mobile number
          </label>
          <div className="flex items-center rounded-xl border border-burgundy/30 bg-bone focus-within:border-burgundy">
            <span className="pl-4 pr-2 text-burgundy/70">+91</span>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="w-full bg-transparent py-3 pr-4 text-base focus:outline-none"
              maxLength={14}
            />
          </div>
          <button type="submit" disabled={!!busy} className="btn-primary mt-4 w-full">
            <PhoneIcon className="h-4 w-4" /> {busy === "send" ? "Sending OTP…" : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} noValidate>
          <label htmlFor="otp" className="mb-1.5 block text-sm font-semibold">
            Enter the 6-digit OTP sent to +91 {phone.replace(/\D/g, "").slice(-10)}
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full rounded-xl border border-burgundy/30 bg-bone px-4 py-3 text-center text-xl tracking-[0.5em] focus:border-burgundy focus:outline-none"
            autoFocus
          />
          <button type="submit" disabled={!!busy} className="btn-primary mt-4 w-full">
            {busy === "verify" || busy === "session" ? "Logging in…" : "Verify and log in"}
          </button>
          <button type="button" onClick={() => setSent(null)} disabled={!!busy} className="btn-link mt-4 w-full justify-center">
            Change number or send again
          </button>
        </form>
      )}

      {busy === "session" && !sent && <p className="mt-4 text-center text-sm text-burgundy/70">Logging in…</p>}
      {error && (
        <p className="mt-4 rounded-xl border border-red-600/30 bg-red-600/10 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div id="recaptcha-box" />
      <p className="mt-6 text-center text-xs text-burgundy/70">We use your number or Google account only to show you your orders.</p>
    </div>
  );
}
