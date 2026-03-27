import Link from "next/link";

import { roleLabels } from "@/lib/rbac";
import { getSupabaseBrowserConfigIssue } from "@/lib/supabase/public-env";

import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const errorLabel =
    params.error === "inactive_user"
      ? "inactive_user"
      : params.error === "rbac_not_configured"
        ? "rbac_not_configured"
        : params.error ?? undefined;
  const configIssue = getSupabaseBrowserConfigIssue();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[36px] border border-stone-200 bg-white/85 shadow-[0_30px_90px_rgba(50,30,10,0.14)] lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative overflow-hidden bg-stone-950 p-8 text-stone-50 sm:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(215,176,124,0.36),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(140,79,44,0.48),transparent_30%)]" />
          <div className="relative z-10 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-200">Pan Express de la 13</p>
              <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Control empresarial real para produccion, mostrador y distribucion.
              </h1>
            </div>
            <p className="max-w-xl text-base leading-7 text-stone-300">
              El ingreso usa Supabase Auth, la sesion se valida en middleware y el RBAC se resuelve desde PostgreSQL antes
              de renderizar cada modulo.
            </p>
          </div>
        </section>

        <section className="bg-[linear-gradient(180deg,rgba(255,252,247,0.96),rgba(245,238,229,0.94))] p-8 sm:p-10">
          <div className="mx-auto max-w-md space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand">Ingreso</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">Entrar al sistema</h2>
              <p className="mt-2 text-sm leading-6 text-stone-500">
                Autenticacion real con Supabase Auth, sesion persistida y permisos cargados desde PostgreSQL.
              </p>
            </div>

            {errorLabel === "inactive_user" ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                Tu usuario esta inactivo.
              </div>
            ) : null}
            {errorLabel === "rbac_not_configured" ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                El usuario no tiene rol asignado en RBAC.
              </div>
            ) : null}
            {configIssue?.isDevelopment ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                El frontend no ve {configIssue.missing.join(", ")}. Reinicia `next dev` despues de corregir `.env.local`.
              </div>
            ) : null}

            <LoginForm
              nextPath={params.next ?? "/dashboard"}
              initialError={
                errorLabel && errorLabel !== "inactive_user" && errorLabel !== "rbac_not_configured"
                  ? errorLabel
                  : undefined
              }
            />

            <div className="rounded-[26px] border border-stone-200 bg-white/80 p-5">
              <p className="text-sm font-semibold text-stone-900">Roles empresariales</p>
              <div className="mt-3 space-y-2 text-sm text-stone-600">
                {Object.values(roleLabels).map((role) => (
                  <div key={role.name} className="rounded-2xl bg-stone-50 px-3 py-2">
                    <span className="font-medium text-stone-800">{role.name}</span>
                    <p className="text-stone-500">{role.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs leading-5 text-stone-500">
              La integracion con Supabase Auth, RBAC y auditoria queda documentada en el proyecto y soportada por migraciones SQL.
              {" "}
              <Link href="https://supabase.com/" className="font-semibold text-brand">
                Ver stack objetivo
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
