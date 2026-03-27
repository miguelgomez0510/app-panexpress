export function RestrictedState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[24px] border border-dashed border-stone-300 bg-stone-50 px-5 py-6 text-sm text-stone-600">
      <p className="font-semibold text-stone-900">{title}</p>
      <p className="mt-2 leading-6">{description}</p>
    </div>
  );
}
