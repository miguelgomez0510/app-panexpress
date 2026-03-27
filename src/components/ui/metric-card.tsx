export function MetricCard({
  label,
  value,
  helper,
  tone = "neutral",
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
}) {
  const accents = {
    neutral: "from-stone-300 to-stone-500",
    success: "from-emerald-300 to-emerald-600",
    warning: "from-amber-300 to-amber-600",
    danger: "from-rose-300 to-rose-600",
    brand: "from-teal-300 to-teal-700",
  };

  return (
    <div className="panel relative overflow-hidden rounded-[28px] p-5 sm:p-6">
      <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accents[tone]}`} />
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-stone-500">{label}</p>
        <span className="rounded-full bg-stone-950/6 px-2.5 py-1 text-xs font-semibold text-stone-600">{helper}</span>
      </div>
      <div className="space-y-3">
        <p className="text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">{value}</p>
        <div className="h-2 rounded-full bg-stone-100">
          <div className={`h-full rounded-full bg-gradient-to-r ${accents[tone]}`} style={{ width: tone === "brand" ? "78%" : tone === "success" ? "69%" : tone === "warning" ? "48%" : tone === "danger" ? "56%" : "60%" }} />
        </div>
      </div>
    </div>
  );
}
