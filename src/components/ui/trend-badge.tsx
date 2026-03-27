export function TrendBadge({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "up" | "flat" | "down";
}) {
  const styles = {
    up: "border-emerald-200 bg-emerald-50 text-emerald-800",
    flat: "border-amber-200 bg-amber-50 text-amber-800",
    down: "border-rose-200 bg-rose-50 text-rose-800",
  };

  const icon = tone === "up" ? "↑" : tone === "down" ? "↓" : "•";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${styles[tone]}`}>
      <span>{icon}</span>
      <span>{label}</span>
      <span>{value}</span>
    </span>
  );
}
