export function PrimaryButton({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-[22px] bg-stone-950 px-4 py-3.5 text-sm font-semibold text-[#f7e7bf] shadow-[0_16px_34px_rgba(24,24,21,0.16)] transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-70 ${className}`}
    >
      {children}
    </button>
  );
}
