import Link from "next/link";

import { getAuthContext, getAuthorizedHomePath } from "@/lib/auth";

export default async function UnauthorizedPage() {
  const context = await getAuthContext();
  const safePath = context ? getAuthorizedHomePath(context) : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="panel w-full max-w-xl rounded-[36px] p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand">Acceso restringido</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          No tienes permisos para ver el dashboard.
        </h1>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          Esta vista solo esta disponible para ADMIN y GERENCIA. No se ha mostrado informacion sensible de resumen,
          KPIs o widgets.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={safePath} className="rounded-[20px] bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand">
            Ir a mi inicio permitido
          </Link>
          <Link href="/login" className="rounded-[20px] border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-700 transition hover:bg-stone-50">
            Cambiar de sesion
          </Link>
        </div>
      </div>
    </div>
  );
}
