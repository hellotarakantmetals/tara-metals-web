import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/admin/auth";
import { ui } from "../ui";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="mx-auto mt-10 max-w-sm sm:mt-20">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/brand/tarakant-logo.svg" alt="TARA METAL" className="mx-auto mb-6 h-16 w-auto" />
      <div className={ui.card}>
        <h1 className="text-2xl">Log in</h1>
        <p className="mt-1 text-[15px] text-burgundy/70">Type your password to change products and photos on your website.</p>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className={`${ui.error} mt-4`}>
            The admin isn&apos;t switched on yet. Your developer needs to add the password and the Sanity key to the website&apos;s settings.
          </p>
        )}
      </div>
    </div>
  );
}
