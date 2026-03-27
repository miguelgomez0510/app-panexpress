import { getRequiredServerEnv } from "@/lib/env";

export function getSupabaseUrl() {
  return getRequiredServerEnv("NEXT_PUBLIC_SUPABASE_URL");
}

export function getSupabaseAnonKey() {
  return getRequiredServerEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");
}

export function getSupabaseServiceRoleKey() {
  return getRequiredServerEnv("SUPABASE_SERVICE_ROLE_KEY");
}
