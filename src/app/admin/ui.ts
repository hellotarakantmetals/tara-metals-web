/** Shared look for the admin screens: big tap targets, plain words, same bone and burgundy as the website. */
export const ui = {
  btn: "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-base font-semibold text-bone shadow-sm transition hover:bg-burgundy/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
  btn2: "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-burgundy/20 bg-bone px-4 py-2.5 text-[15px] font-semibold text-burgundy shadow-sm transition hover:border-burgundy/40 hover:bg-burgundy/[0.04] disabled:cursor-not-allowed disabled:opacity-50",
  btnDanger:
    "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-red-600/30 bg-bone px-4 py-2.5 text-[15px] font-semibold text-red-800 transition hover:bg-red-600/10 disabled:cursor-not-allowed disabled:opacity-50",
  input:
    "block w-full rounded-xl border border-burgundy/30 bg-bone px-4 py-3 text-base text-burgundy focus:border-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10",
  label: "mb-1.5 block text-[15px] font-semibold text-burgundy",
  hint: "mt-1.5 text-sm text-burgundy/70",
  card: "rounded-2xl border border-burgundy/15 bg-bone p-4 shadow-sm sm:p-6",
  error: "rounded-xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-[15px] text-red-900",
  success: "rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-3 text-[15px] text-emerald-900",
};
