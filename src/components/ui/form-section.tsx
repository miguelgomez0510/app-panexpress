export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-[#fbf8f1] p-4">
      <div>
        <h3 className="text-sm font-semibold tracking-[0.01em] text-stone-950">{title}</h3>
        {description ? <p className="mt-1 text-sm text-stone-500">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
