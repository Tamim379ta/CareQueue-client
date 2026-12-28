export const ui = {
  card: "rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5",
  input: "w-full rounded-xl border border-black/15 bg-transparent px-4 py-2.5 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-white/15",
  primary: "rounded-xl bg-teal-600 px-4 py-2.5 font-medium text-white transition hover:bg-teal-700 disabled:opacity-50",
  ghost: "rounded-xl border border-black/15 px-3 py-2 text-sm transition hover:border-teal-500 hover:text-teal-600 disabled:opacity-50 dark:border-white/15",
};
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });