export function ModuleHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Pan Express</p>
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-stone-950 sm:text-[2.75rem]">{title}</h1>
          <p className="max-w-2xl text-sm leading-6 text-stone-500">{description}</p>
        </div>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
