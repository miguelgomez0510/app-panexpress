export function StatIndicator({
  label,
  value,
  helper,
  tone = "neutral",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "neutral" | "danger" | "warning" | "success" | "brand";
}) {
  const tones = {
    neutral: "bg-stone-950/8 text-stone-700",
    danger: "bg-rose-100 text-rose-700",
    warning: "bg-amber-100 text-amber-700",
    success: "bg-emerald-100 text-emerald-700",
    brand: "bg-teal-100 text-teal-700",
  };

  return (
    <div className="soft-panel rounded-[24px] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-stone-600">{label}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{helper}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-stone-950">{value}</p>
    </div>
  );
}
