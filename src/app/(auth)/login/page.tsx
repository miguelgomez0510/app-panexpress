import Link from "next/link";

import { AuthCard } from "@/components/ui/auth-card";
import { ErrorMessage } from "@/components/ui/error-message";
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
    <div className="min-h-screen px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-[36px] border border-[rgba(32,26,18,0.1)] bg-[rgba(255,252,247,0.76)] shadow-[0_36px_100px_rgba(35,26,17,0.12)] backdrop-blur lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative overflow-hidden bg-[linear-gradient(160deg,#161311_0%,#211b15_58%,#5f4728_100%)] p-8 text-stone-50 sm:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(215,181,116,0.28),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(255,243,214,0.08),transparent_24%)]" />
          <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,236,201,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,236,201,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
          <div className="absolute -bottom-24 left-8 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(246,213,151,0.18),transparent_70%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1dfb5] text-sm font-bold text-stone-950">
                  PE
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#f2dfb1]">Pan Express de la 13</p>
                  <p className="text-sm text-stone-300">Sistema operativo empresarial</p>
                </div>
              </div>

              <h1 className="mt-8 max-w-2xl text-4xl font-semibold tracking-[-0.05em] text-balance sm:text-5xl lg:text-[3.6rem]">
                Control total de tu operación panadera
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-stone-300 sm:text-lg">
                Producción, distribución y ventas en un solo sistema con lectura ejecutiva, control diario y trazabilidad operativa.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f2dfb1]">Producción</p>
                <p className="mt-2 text-sm leading-6 text-stone-300">Turnos, merma y lotes visibles en tiempo real.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f2dfb1]">Distribución</p>
                <p className="mt-2 text-sm leading-6 text-stone-300">Despachos, recaudos y cartera en una sola vista.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/6 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f2dfb1]">Dirección</p>
                <p className="mt-2 text-sm leading-6 text-stone-300">KPIs claros para decidir rápido y con contexto.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center bg-[linear-gradient(180deg,rgba(255,252,247,0.98),rgba(247,240,229,0.94))] p-5 sm:p-8 lg:p-10">
          <div className="mx-auto w-full max-w-lg space-y-6">
            <AuthCard
              title="Entrar al sistema"
              subtitle="Ingresa con tu cuenta corporativa para acceder a la operación, la analítica y el control administrativo."
            >
              <div className="space-y-4">
                {errorLabel === "inactive_user" ? <ErrorMessage>Tu usuario está inactivo. Solicita reactivación al administrador.</ErrorMessage> : null}
                {errorLabel === "rbac_not_configured" ? <ErrorMessage>Tu usuario aún no tiene permisos asignados en el sistema.</ErrorMessage> : null}
                {configIssue?.isDevelopment ? (
                  <ErrorMessage tone="warning">
                    El frontend no ve {configIssue.missing.join(", ")}. Reinicia `next dev` después de corregir `.env.local`.
                  </ErrorMessage>
                ) : null}

                <LoginForm
                  nextPath={params.next ?? "/dashboard"}
                  initialError={
                    errorLabel && errorLabel !== "inactive_user" && errorLabel !== "rbac_not_configured"
                      ? errorLabel
                      : undefined
                  }
                />
              </div>
            </AuthCard>

            <div className="rounded-[28px] border border-[rgba(32,26,18,0.08)] bg-white/75 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-stone-950">Acceso por rol</p>
                  <p className="mt-1 text-sm text-stone-500">Permisos alineados con la operación diaria.</p>
                </div>
                <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-[#fbf3de] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-700">
                  RBAC
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.values(roleLabels).map((role) => (
                  <div key={role.name} className="rounded-[20px] border border-[rgba(32,26,18,0.06)] bg-[#fcfaf5] px-4 py-3">
                    <p className="text-sm font-semibold text-stone-900">{role.name}</p>
                    <p className="mt-1 text-sm leading-6 text-stone-500">{role.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs leading-5 text-stone-500">
              La autenticación y la autorización siguen usando Supabase Auth y PostgreSQL.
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
