import { redirect } from "next/navigation";

import {
  AppRoleCode,
  AuthorizationContext,
  ManagedUser,
  PermissionCode,
  canAccessRoute,
  canAccessDashboard,
  getFirstAllowedRoute,
  hasAnyPermission,
  isRoleCode,
  permissionDefinitions,
  roleLabels,
  rolePermissionMatrix,
} from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type AuthContextRow = {
  user_id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  role_code: string;
  role_name: string;
  role_description: string;
  permission_codes: string[] | null;
};

type RoleRow = {
  code: string;
  name: string;
  description: string;
};

type ManagedUserRow = {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  role_code: string;
  role_name: string;
  created_at: string;
};

type AuthMetadataUser = {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: {
    full_name?: string;
  };
  app_metadata?: {
    role?: string;
    permissions?: string[];
    is_active?: boolean;
    role_name?: string;
    role_description?: string;
  };
};

const validPermissionCodes = new Set(permissionDefinitions.map((permission) => permission.code));

export type AuditLogPayload = {
  userId: string;
  action: string;
  module: string;
  details?: Record<string, unknown>;
};

export type PostLoginResult =
  | {
      ok: true;
      redirectTo: string;
    }
  | {
      ok: false;
      error: "invalid_credentials" | "inactive_user" | "rbac_not_configured" | "unexpected_failure";
    };

function mapAuthorizationContext(row: AuthContextRow): AuthorizationContext {
  return {
    user: {
      id: row.user_id,
      email: row.email,
      fullName: row.full_name,
      isActive: row.is_active,
    },
    role: {
      code: row.role_code as AuthorizationContext["role"]["code"],
      name: row.role_name,
      description: row.role_description,
    },
    permissions: (row.permission_codes ?? []) as PermissionCode[],
  };
}

function isMissingSchemaError(error: { message?: string | null; code?: string | null } | null) {
  if (!error) {
    return false;
  }

  const message = (error.message ?? "").toLowerCase();

  return (
    error.code === "PGRST205" ||
    message.includes("schema cache") ||
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("could not find the function")
  );
}

function getRoleDefinition(roleCode: AppRoleCode) {
  const label = roleLabels[roleCode];

  return {
    code: roleCode,
    name: label.name,
    description: label.description,
  };
}

function normalizePermissionCodes(
  roleCode: AppRoleCode,
  permissions: string[] | undefined,
): PermissionCode[] {
  const filtered = (permissions ?? []).filter((permission): permission is PermissionCode =>
    validPermissionCodes.has(permission as PermissionCode),
  );

  return filtered.length > 0 ? filtered : rolePermissionMatrix[roleCode];
}

function mapAuthorizationContextFromMetadata(user: AuthMetadataUser): AuthorizationContext | null {
  const roleCode = user.app_metadata?.role;

  if (!roleCode || !isRoleCode(roleCode)) {
    return null;
  }

  const role = getRoleDefinition(roleCode);

  return {
    user: {
      id: user.id,
      email: user.email ?? "",
      fullName: user.user_metadata?.full_name?.trim() || (user.email ?? "Usuario Pan Express"),
      isActive: user.app_metadata?.is_active !== false,
    },
    role,
    permissions: normalizePermissionCodes(roleCode, user.app_metadata?.permissions),
  };
}

function mapManagedUserFromMetadata(user: AuthMetadataUser): ManagedUser | null {
  const context = mapAuthorizationContextFromMetadata(user);

  if (!context) {
    return null;
  }

  return {
    id: context.user.id,
    email: context.user.email,
    fullName: context.user.fullName,
    isActive: context.user.isActive,
    roleCode: context.role.code,
    roleName: context.role.name,
    createdAt: user.created_at ?? new Date(0).toISOString(),
  };
}

async function getAuthUserAuthorizationContext(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(userId);

  if (error || !data.user) {
    throw new Error(error?.message ?? "Authenticated user does not exist in Supabase Auth.");
  }

  const context = mapAuthorizationContextFromMetadata(data.user as AuthMetadataUser);

  if (!context) {
    throw new Error("Authenticated user does not have RBAC metadata.");
  }

  return context;
}

async function listAllAuthUsers() {
  const admin = createSupabaseAdminClient();
  const users: AuthMetadataUser[] = [];
  let page = 1;

  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });

    if (error) {
      throw new Error(`Unable to list auth users: ${error.message}`);
    }

    users.push(...((data.users ?? []) as AuthMetadataUser[]));

    if (!data.users || data.users.length < 200) {
      break;
    }

    page += 1;
  }

  return users;
}

async function fetchAuthorizationContext(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("get_user_authorization_context", {
    target_user_id: userId,
  });

  if (error) {
    if (isMissingSchemaError(error)) {
      return getAuthUserAuthorizationContext(userId);
    }

    throw new Error(`Unable to load RBAC context: ${error.message}`);
  }

  const row = (data?.[0] ?? null) as AuthContextRow | null;

  if (!row) {
    throw new Error("Authenticated user does not have an RBAC profile.");
  }

  return mapAuthorizationContext(row);
}

export async function getAuthContext(): Promise<AuthorizationContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const context = await fetchAuthorizationContext(user.id);

  if (!context.user.isActive) {
    await supabase.auth.signOut();
    return null;
  }

  return context;
}

export async function requireAuth() {
  const context = await getAuthContext();

  if (!context) {
    redirect("/login");
  }

  return context;
}

export async function requirePermissions(requiredPermissions: PermissionCode[]) {
  const context = await requireAuth();

  if (!hasAnyPermission(context.permissions, requiredPermissions)) {
    redirect("/unauthorized");
  }

  return context;
}

export async function requireDashboardAccess() {
  const context = await requireAuth();

  if (!canAccessDashboard(context.role.code, context.permissions)) {
    redirect("/unauthorized?from=/dashboard");
  }

  return context;
}

export function getAuthorizedHomePath(context: AuthorizationContext) {
  return getFirstAllowedRoute(context.role.code, context.permissions);
}

export async function resolvePostLoginRedirect(nextPath: string): Promise<PostLoginResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "invalid_credentials" };
  }

  let context: AuthorizationContext;

  try {
    context = await fetchAuthorizationContext(user.id);
  } catch {
    await supabase.auth.signOut();
    return { ok: false, error: "rbac_not_configured" };
  }

  if (!context.user.isActive) {
    await supabase.auth.signOut();
    return { ok: false, error: "inactive_user" };
  }

  try {
    await createAuditLog({
      userId: user.id,
      action: "login",
      module: "auth",
      details: { email: user.email ?? context.user.email },
    });
  } catch {
    // Audit failures should not block access once auth and RBAC are valid.
  }

  const targetPath = nextPath.startsWith("/") ? nextPath : "/dashboard";
  const redirectTo = canAccessRoute(targetPath, context.role.code, context.permissions)
    ? targetPath
    : getAuthorizedHomePath(context);

  return { ok: true, redirectTo };
}

export async function loginAction(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "/dashboard");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect("/login?error=invalid_credentials");
  }

  const result = await resolvePostLoginRedirect(nextPath);

  if (!result.ok) {
    redirect(`/login?error=${result.error}`);
  }

  redirect(result.redirectTo);
}

export async function logoutAction() {
  "use server";

  const context = await getAuthContext();
  const supabase = await createSupabaseServerClient();

  if (context) {
    await createAuditLog({
      userId: context.user.id,
      action: "logout",
      module: "auth",
    });
  }

  await supabase.auth.signOut();
  redirect("/login");
}

export async function createAuditLog(payload: AuditLogPayload) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("audit_logs").insert({
    user_id: payload.userId,
    action: payload.action,
    module: payload.module,
    details: payload.details ?? {},
  });

  if (error) {
    if (isMissingSchemaError(error)) {
      return;
    }

    throw new Error(`Unable to write audit log: ${error.message}`);
  }
}

export async function listRoles() {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("roles")
    .select("code,name,description")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    if (isMissingSchemaError(error)) {
      return (Object.entries(roleLabels) as Array<[AppRoleCode, (typeof roleLabels)[AppRoleCode]]>).map(
        ([code, role]) => ({
          code,
          name: role.name,
          description: role.description,
        }),
      );
    }

    throw new Error(`Unable to list roles: ${error.message}`);
  }

  return (data ?? []) as RoleRow[];
}

export async function listManagedUsers(): Promise<ManagedUser[]> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("rbac_users_overview")
    .select("id,email,full_name,is_active,role_code,role_name,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingSchemaError(error)) {
      const users = await listAllAuthUsers();

      return users
        .map(mapManagedUserFromMetadata)
        .filter((user): user is ManagedUser => Boolean(user))
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    }

    throw new Error(`Unable to list users: ${error.message}`);
  }

  return ((data ?? []) as ManagedUserRow[]).map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    isActive: row.is_active,
    roleCode: row.role_code as ManagedUser["roleCode"],
    roleName: row.role_name,
    createdAt: row.created_at,
  }));
}

export async function listAuditLogs(limit = 20) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("audit_logs")
    .select("id,user_id,action,module,details,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (isMissingSchemaError(error)) {
      return [];
    }

    throw new Error(`Unable to list audit logs: ${error.message}`);
  }

  return data ?? [];
}

export function isAllowedRole(
  actualRole: AppRoleCode,
  allowedRoles?: AppRoleCode[],
) {
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  return allowedRoles.includes(actualRole);
}

export function buildRoleMetadata(roleCode: AppRoleCode, isActive = true) {
  const role = getRoleDefinition(roleCode);

  return {
    role: role.code,
    role_name: role.name,
    role_description: role.description,
    permissions: rolePermissionMatrix[roleCode],
    is_active: isActive,
  };
}

export function isSchemaMissingError(
  error: { message?: string | null; code?: string | null } | null,
) {
  return isMissingSchemaError(error);
}
