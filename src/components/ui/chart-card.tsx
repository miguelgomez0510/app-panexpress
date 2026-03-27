export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel rounded-[28px] p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-[rgba(32,26,18,0.08)] pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-stone-950">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-stone-500">{subtitle}</p> : null}
        </div>
        <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-[#f8f2e8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-600">
          Analitica
        </span>
      </div>
      {children}
    </section>
  );
}
