interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

export function InputField({ label, icon, className = "", ...props }: InputFieldProps) {
  return (
    <label className="space-y-2 text-sm">
      <span className="font-medium text-stone-700">{label}</span>
      <span className="flex items-center gap-3 rounded-[22px] border border-[rgba(32,26,18,0.1)] bg-white px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
        {icon ? <span className="text-stone-400">{icon}</span> : null}
        <input {...props} className={`w-full border-0 bg-transparent p-0 text-stone-900 shadow-none focus:border-0 focus:bg-transparent focus:shadow-none ${className}`} />
      </span>
    </label>
  );
}
