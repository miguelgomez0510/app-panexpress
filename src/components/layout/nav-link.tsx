"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-[20px] px-3 py-3 text-sm font-medium transition ${
        isActive
          ? "bg-stone-950 text-stone-50 shadow-[0_16px_34px_rgba(24,24,21,0.18)]"
          : "text-stone-600 hover:bg-white hover:text-stone-950"
      }`}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-2xl border transition ${
          isActive
            ? "border-white/12 bg-white/10 text-[#f4e5bf]"
            : "border-[rgba(32,26,18,0.08)] bg-[#f6f1e7] text-stone-700 group-hover:border-[#dcc48c]"
        }`}
      >
        {children}
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
