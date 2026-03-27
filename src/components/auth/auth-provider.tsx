"use client";

import { createContext, useContext } from "react";

import {
  AuthorizationContext,
  PermissionCode,
  hasAnyPermission,
  hasPermission,
} from "@/lib/rbac";

const AuthContext = createContext<AuthorizationContext | null>(null);

export function AuthProvider({
  value,
  children,
}: {
  value: AuthorizationContext;
  children: React.ReactNode;
}) {
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthorization() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthorization must be used within AuthProvider.");
  }

  return context;
}

export function useCan(permission: PermissionCode) {
  const context = useAuthorization();
  return hasPermission(context.permissions, permission);
}

export function useCanAny(permissions: PermissionCode[]) {
  const context = useAuthorization();
  return hasAnyPermission(context.permissions, permissions);
}
