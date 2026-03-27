interface StatusBadgeProps {
  label: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "brand";
}

const tones = {
  neutral: "border border-stone-200 bg-stone-100/90 text-stone-700",
  success: "border border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border border-amber-200 bg-amber-50 text-amber-800",
  danger: "border border-rose-200 bg-rose-50 text-rose-800",
  brand: "border border-[#e1c98f] bg-[#fbf3de] text-[#7b5e20]",
};

export function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${tones[tone]}`}>{label}</span>;
}
