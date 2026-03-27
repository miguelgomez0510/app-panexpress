"use client";

import { PermissionCode } from "@/lib/rbac";
import { useCan, useCanAny } from "@/components/auth/auth-provider";

export function PermissionGuard({
  permission,
  permissions,
  fallback = null,
  children,
}: {
  permission?: PermissionCode;
  permissions?: PermissionCode[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const canSingle = useCan(permission ?? "dashboard.view");
  const canMultiple = useCanAny(permissions ?? []);
  const allowed = permission ? canSingle : canMultiple;

  if (!allowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
