export function ErrorMessage({
  children,
  tone = "error",
}: {
  children: React.ReactNode;
  tone?: "error" | "warning";
}) {
  return (
    <div
      className={`rounded-[20px] border px-4 py-3 text-sm ${
        tone === "warning"
          ? "border-amber-200 bg-[#fbf3de] text-[#7b5e20]"
          : "border-rose-200 bg-rose-50/80 text-[#8a4a40]"
      }`}
    >
      {children}
    </div>
  );
}
