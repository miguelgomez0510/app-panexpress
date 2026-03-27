import Link from "next/link";

import { AuthProvider } from "@/components/auth/auth-provider";
import { NavLink } from "@/components/layout/nav-link";
import { logoutAction } from "@/lib/auth";
import { navItems } from "@/lib/navigation";
import { AuthorizationContext, canAccessDashboard, hasAnyPermission } from "@/lib/rbac";

function AppIcon({ module }: { module: string }) {
  const common = "h-[18px] w-[18px] stroke-[1.8]";

  switch (module) {
    case "dashboard":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M4 13h7V4H4v9Zm9 7h7V11h-7v9Zm-9 0h7v-5H4v5Zm9-11h7V4h-7v5Z" stroke="currentColor" /></svg>;
    case "sales":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M5 19V9m7 10V5m7 14v-7" stroke="currentColor" strokeLinecap="round" /><path d="m3 7 4-3 5 4 5-3 4 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "dispatches":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M3 7h11v8H3zM14 10h3l4 3v2h-7zM7 19a1.5 1.5 0 1 0 0-.01ZM18 19a1.5 1.5 0 1 0 0-.01Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "collections":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M12 3v18M7.5 7.5c0-1.7 1.8-3 4.5-3s4.5 1.3 4.5 3-1.8 3-4.5 3-4.5 1.3-4.5 3 1.8 3 4.5 3 4.5-1.3 4.5-3" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "production":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M12 3c3 3 4.5 5.5 4.5 8A4.5 4.5 0 0 1 12 15.5 4.5 4.5 0 0 1 7.5 11C7.5 8.5 9 6 12 3Z" stroke="currentColor" /><path d="M6 20c1.5-2 3.5-3 6-3s4.5 1 6 3" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "inventory":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M4 7 12 3l8 4-8 4-8-4Zm0 0v10l8 4 8-4V7" stroke="currentColor" strokeLinejoin="round" /></svg>;
    case "purchases":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M6 6h15l-1.5 8h-11Z" stroke="currentColor" strokeLinejoin="round" /><path d="M6 6 5 3H3M9 20a1 1 0 1 0 0-.01ZM18 20a1 1 0 1 0 0-.01Z" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "expenses":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M7 4h10v16H7z" stroke="currentColor" /><path d="M9.5 9h5M9.5 13h5M9.5 17h3" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "cash":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" /><path d="M12 9v6M9.5 10.5c0-.8 1-1.5 2.5-1.5s2.5.7 2.5 1.5-1 1.5-2.5 1.5-2.5.7-2.5 1.5S10.5 15 12 15s2.5-.7 2.5-1.5" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "receivables":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M5 5h14v14H5z" stroke="currentColor" /><path d="M8 9h8M8 13h5M8 17h4" stroke="currentColor" strokeLinecap="round" /></svg>;
    case "reports":
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M6 20V10m6 10V4m6 16v-7" stroke="currentColor" strokeLinecap="round" /><path d="M4 20h16" stroke="currentColor" strokeLinecap="round" /></svg>;
    default:
      return <svg viewBox="0 0 24 24" fill="none" className={common}><path d="M4 12h16M12 4v16" stroke="currentColor" strokeLinecap="round" /></svg>;
  }
}

export function AppShell({
  context,
  children,
}: {
  context: AuthorizationContext;
  children: React.ReactNode;
}) {
  const allowedItems = navItems.filter((item) => {
    if (item.href === "/dashboard") {
      return canAccessDashboard(context.role.code, context.permissions);
    }

    return hasAnyPermission(context.permissions, item.permissions);
  });

  return (
    <AuthProvider value={context}>
      <div className="dashboard-grid min-h-screen bg-transparent">
        <div className="mx-auto grid min-h-screen max-w-[1680px] gap-5 px-4 py-4 lg:grid-cols-[288px_minmax(0,1fr)] lg:px-6">
          <aside className="panel sticky top-4 hidden h-[calc(100vh-2rem)] rounded-[32px] p-5 lg:flex lg:flex-col">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-stone-950 text-lg font-semibold text-[#f4e5bf] shadow-[0_18px_40px_rgba(24,24,21,0.16)]">
                PE
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand">Pan Express</p>
                <p className="mt-1 text-base font-semibold text-stone-950">Control empresarial</p>
              </div>
            </div>

            <nav className="flex w-full flex-1 flex-col gap-1.5 overflow-y-auto">
              {allowedItems.map((item) => (
                <NavLink key={item.href} href={item.href} label={item.label}>
                    <AppIcon module={item.module} />
                </NavLink>
              ))}
            </nav>

            <div className="mt-5 rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-[#1d1916] px-4 py-4 text-stone-50">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#cfbb8f]">Sesion activa</p>
              <p className="mt-2 text-sm font-semibold">{context.user.fullName}</p>
              <p className="mt-1 text-sm text-stone-300">{context.role.name}</p>
            </div>

            <form action={logoutAction} className="mt-3 w-full">
              <button type="submit" className="w-full rounded-[18px] border border-[rgba(32,26,18,0.14)] bg-white/75 px-3 py-3 text-sm font-semibold text-stone-700 hover:border-brand hover:bg-white">
                Salir
              </button>
            </form>
          </aside>

          <main className="flex min-w-0 flex-col gap-5">
            <details className="panel rounded-[28px] p-4 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand">Pan Express</p>
                  <h1 className="text-lg font-semibold text-stone-950">{context.user.fullName}</h1>
                  <p className="text-sm text-stone-500">{context.role.name}</p>
                </div>
                <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-[#f8f2e8] px-3 py-2 text-xs font-semibold text-stone-700">Menu</span>
              </summary>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {allowedItems.map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-[22px] border border-[rgba(32,26,18,0.08)] bg-white/85 px-3 py-3 text-center text-sm font-medium text-stone-700">
                    <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f6f1e7] text-stone-700">
                      <AppIcon module={item.module} />
                    </span>
                    {item.label}
                  </Link>
                ))}
              </div>
              <form action={logoutAction} className="mt-4">
                <button type="submit" className="w-full rounded-[20px] border border-[rgba(32,26,18,0.14)] bg-white/75 px-4 py-3 text-sm font-semibold text-stone-700">
                  Cerrar sesion
                </button>
              </form>
            </details>

            {children}
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
