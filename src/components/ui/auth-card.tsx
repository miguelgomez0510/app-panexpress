export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="panel rounded-[32px] p-7 sm:p-8">
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand">Ingreso seguro</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-stone-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-stone-500">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
