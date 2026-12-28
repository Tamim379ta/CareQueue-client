const styles = {
  BOOKED: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  CHECKED_IN: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  IN_CONSULTATION: "bg-teal-500/15 text-teal-600 dark:text-teal-300",
  COMPLETED: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  NO_SHOW: "bg-red-500/15 text-red-600 dark:text-red-300",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status] ?? ""}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}