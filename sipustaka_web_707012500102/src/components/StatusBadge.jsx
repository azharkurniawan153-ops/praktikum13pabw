export default function StatusBadge({ status }) {
  const returned = status === "Dikembalikan";
  return (
    <span
      className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
        returned
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
          : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
      }`}
    >
      {status}
    </span>
  );
}
