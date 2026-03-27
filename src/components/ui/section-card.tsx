export function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel rounded-[30px] p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl">{title}</h2>
        {subtitle ? <p className="max-w-2xl text-sm leading-6 text-stone-500">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}
