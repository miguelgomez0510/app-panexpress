"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  createSupabaseBrowserClient,
} from "@/lib/supabase/browser";
import { getSupabaseBrowserConfigIssue } from "@/lib/supabase/public-env";

const errorLabels: Record<string, string> = {
  invalid_credentials: "Credenciales invalidas.",
  email_not_confirmed: "El correo aun no ha sido confirmado.",
  missing_public_env: "Falta la configuracion publica de Supabase para el frontend.",
  inactive_user: "Tu usuario esta inactivo.",
  rbac_not_configured: "El usuario no tiene rol asignado en RBAC.",
  unexpected_failure: "No fue posible iniciar sesion. Intenta de nuevo.",
};

function normalizeAuthError(message: string | null) {
  if (!message) {
    return "unexpected_failure";
  }

  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "invalid_credentials";
  }

  if (normalized.includes("email not confirmed")) {
    return "email_not_confirmed";
  }

  return "unexpected_failure";
}

export function LoginForm({
  nextPath,
  initialError,
}: {
  nextPath: string;
  initialError?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState(initialError ?? null);
  const [isPending, startTransition] = useTransition();
  const configIssue = getSupabaseBrowserConfigIssue();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);

        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email") ?? "").trim().toLowerCase();
        const password = String(formData.get("password") ?? "");
        const safeNextPath = nextPath.startsWith("/") ? nextPath : "/dashboard";

        startTransition(async () => {
          const supabase = createSupabaseBrowserClient();

          if (!supabase) {
            setError("missing_public_env");
            return;
          }

          const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) {
            setError(normalizeAuthError(error.message));
            return;
          }

          await supabase.auth.getSession();

          const response = await fetch(`/api/auth/post-login?next=${encodeURIComponent(safeNextPath)}`, {
            method: "GET",
            cache: "no-store",
          });
          const result = (await response.json()) as
            | { redirectTo: string }
            | { error: keyof typeof errorLabels };

          if (!response.ok || !("redirectTo" in result)) {
            setError("error" in result ? result.error : "unexpected_failure");
            return;
          }

          router.replace(result.redirectTo);
          router.refresh();
        });
      }}
    >
      {configIssue?.isDevelopment ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Configuracion incompleta en desarrollo: faltan {configIssue.missing.join(", ")} en `.env.local`.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorLabels[error] ?? errorLabels.unexpected_failure}
        </div>
      ) : null}

      <label className="space-y-2 text-sm">
        <span className="font-medium text-stone-700">Correo</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          className="w-full rounded-[22px] border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-brand"
        />
      </label>
      <label className="space-y-2 text-sm">
        <span className="font-medium text-stone-700">Contrasena</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-[22px] border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-brand"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-[22px] bg-stone-950 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Ingresando..." : "Ingresar"}
      </button>
    </form>
  );
}
