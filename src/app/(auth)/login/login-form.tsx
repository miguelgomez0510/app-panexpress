"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";

import { ErrorMessage } from "@/components/ui/error-message";
import { InputField } from "@/components/ui/input-field";
import { PrimaryButton } from "@/components/ui/primary-button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getSupabaseBrowserConfigIssue } from "@/lib/supabase/public-env";

const errorLabels: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "El correo aún no ha sido confirmado.",
  missing_public_env: "Falta la configuración pública de Supabase para el frontend.",
  inactive_user: "Tu usuario está inactivo.",
  rbac_not_configured: "El usuario no tiene rol asignado en RBAC.",
  unexpected_failure: "No fue posible iniciar sesión. Intenta de nuevo.",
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

function FieldIcon({ kind }: { kind: "email" | "password" }) {
  if (kind === "email") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 stroke-[1.7]">
        <path d="M4 7h16v10H4z" stroke="currentColor" />
        <path d="m5 8 7 5 7-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 stroke-[1.7]">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="currentColor" />
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" />
      <path d="M12 14.5v2" stroke="currentColor" strokeLinecap="round" />
    </svg>
  );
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
        <ErrorMessage tone="warning">
          Configuración incompleta en desarrollo: faltan {configIssue.missing.join(", ")} en `.env.local`.
        </ErrorMessage>
      ) : null}

      {error ? <ErrorMessage>{errorLabels[error] ?? errorLabels.unexpected_failure}</ErrorMessage> : null}

      <InputField
        label="Correo"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="correo@panexpress.com"
        icon={<FieldIcon kind="email" />}
      />
      <InputField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Ingresa tu contraseña"
        icon={<FieldIcon kind="password" />}
      />

      <div className="rounded-[22px] border border-[rgba(32,26,18,0.08)] bg-[#fcfaf5] px-4 py-3 text-sm text-stone-500">
        Acceso seguro con sesión persistida y permisos cargados antes de entrar al módulo.
      </div>

      <PrimaryButton type="submit" disabled={isPending} className="w-full">
        {isPending ? "Ingresando..." : "Ingresar al sistema"}
      </PrimaryButton>
    </form>
  );
}
