export function MetricCard({
  label,
  value,
  helper,
  tone = "neutral",
  emphasis = "normal",
  footer,
}: {
  label: string;
  value: string;
  helper: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
  emphasis?: "normal" | "critical";
  footer?: React.ReactNode;
}) {
  const accents = {
    neutral: "from-stone-400 to-stone-800",
    success: "from-emerald-300 to-emerald-700",
    warning: "from-amber-300 to-amber-700",
    danger: "from-rose-300 to-rose-700",
    brand: "from-[#dcc48c] to-[#8c6d2b]",
  };

  return (
    <div className={`panel relative overflow-hidden rounded-[28px] p-5 sm:p-6 ${emphasis === "critical" ? "ring-1 ring-[rgba(169,131,56,0.28)]" : ""}`}>
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(169,131,56,0.9),transparent)]" />
      <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(169,131,56,0.16),transparent_70%)]" />
      <div className="relative mb-8 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-stone-950 sm:text-[2.45rem]">{value}</p>
        </div>
        <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-[#f8f2e8] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-600">{helper}</span>
      </div>
      <div className="relative space-y-3">
        <div className="h-2 rounded-full bg-stone-200/70">
          <div className={`h-full rounded-full bg-gradient-to-r ${accents[tone]}`} style={{ width: tone === "brand" ? "78%" : tone === "success" ? "69%" : tone === "warning" ? "48%" : tone === "danger" ? "56%" : "60%" }} />
        </div>
        {footer ?? <p className="text-sm text-stone-500">Lectura rapida para seguimiento gerencial.</p>}
      </div>
    </div>
  );
}
