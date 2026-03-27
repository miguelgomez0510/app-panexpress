"use server";

import { revalidatePath } from "next/cache";

import {
  buildRoleMetadata,
  createAuditLog,
  isSchemaMissingError,
  requirePermissions,
} from "@/lib/auth";
import { AppRoleCode, isRoleCode } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

async function findRoleId(roleCode: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("roles").select("id").eq("code", roleCode).single();

  if (error) {
    if (isSchemaMissingError(error)) {
      return null;
    }

    throw new Error(`Role not found: ${roleCode}`);
  }

  if (!data) {
    throw new Error(`Role not found: ${roleCode}`);
  }

  return data.id as string;
}

function parseRoleCode(roleCode: string): AppRoleCode {
  if (!isRoleCode(roleCode)) {
    throw new Error(`Invalid role code: ${roleCode}`);
  }

  return roleCode;
}

async function getUserRoleMetadata(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(userId);

  if (error || !data.user) {
    throw new Error(error?.message ?? "Unable to load auth user.");
  }

  const currentRole = data.user.app_metadata?.role;
  const nextRole = isRoleCode(currentRole) ? currentRole : "CAJERO";
  const isActive = data.user.app_metadata?.is_active !== false;

  return {
    user: data.user,
    roleCode: nextRole,
    isActive,
  };
}

async function updateAuthUserRoleMetadata(
  userId: string,
  roleCode: AppRoleCode,
  isActive: boolean,
) {
  const admin = createSupabaseAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: buildRoleMetadata(roleCode, isActive),
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function createUserAction(formData: FormData) {
  const context = await requirePermissions(["users.create"]);
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const roleCode = parseRoleCode(String(formData.get("roleCode") ?? ""));

  const admin = createSupabaseAdminClient();
  const roleId = await findRoleId(roleCode);
  const authResult = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
    app_metadata: buildRoleMetadata(roleCode, true),
  });

  if (authResult.error || !authResult.data.user) {
    throw new Error(authResult.error?.message ?? "Unable to create auth user.");
  }

  const userId = authResult.data.user.id;
  if (roleId) {
    const userInsert = await admin.from("users").insert({
      id: userId,
      full_name: fullName,
      email,
      is_active: true,
    });

    if (userInsert.error && !isSchemaMissingError(userInsert.error)) {
      throw new Error(userInsert.error.message);
    }

    const roleInsert = await admin.from("user_roles").insert({
      user_id: userId,
      role_id: roleId,
      assigned_by: context.user.id,
      is_active: true,
    });

    if (roleInsert.error && !isSchemaMissingError(roleInsert.error)) {
      throw new Error(roleInsert.error.message);
    }
  }

  await createAuditLog({
    userId: context.user.id,
    action: "user.create",
    module: "settings",
    details: { createdUserId: userId, email, roleCode },
  });

  revalidatePath("/configuracion");
}

export async function updateUserRoleAction(formData: FormData) {
  const context = await requirePermissions(["users.assign_role"]);
  const userId = String(formData.get("userId") ?? "");
  const roleCode = parseRoleCode(String(formData.get("roleCode") ?? ""));

  const admin = createSupabaseAdminClient();
  const authUser = await getUserRoleMetadata(userId);
  const roleId = await findRoleId(roleCode);
  await updateAuthUserRoleMetadata(userId, roleCode, authUser.isActive);

  if (roleId) {
    const currentRolesUpdate = await admin
      .from("user_roles")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("is_active", true);

    if (currentRolesUpdate.error && !isSchemaMissingError(currentRolesUpdate.error)) {
      throw new Error(currentRolesUpdate.error.message);
    }

    const insertResult = await admin.from("user_roles").insert({
      user_id: userId,
      role_id: roleId,
      assigned_by: context.user.id,
      is_active: true,
    });

    if (insertResult.error && !isSchemaMissingError(insertResult.error)) {
      throw new Error(insertResult.error.message);
    }
  }

  await createAuditLog({
    userId: context.user.id,
    action: "user.role_change",
    module: "settings",
    details: { affectedUserId: userId, roleCode },
  });

  revalidatePath("/configuracion");
}

export async function toggleUserStatusAction(formData: FormData) {
  const context = await requirePermissions(["users.deactivate"]);
  const userId = String(formData.get("userId") ?? "");
  const nextIsActive = String(formData.get("nextIsActive") ?? "") === "true";

  const admin = createSupabaseAdminClient();
  const authUser = await getUserRoleMetadata(userId);
  await updateAuthUserRoleMetadata(userId, authUser.roleCode, nextIsActive);

  const updateResult = await admin
    .from("users")
    .update({ is_active: nextIsActive, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (updateResult.error && !isSchemaMissingError(updateResult.error)) {
    throw new Error(updateResult.error.message);
  }

  await createAuditLog({
    userId: context.user.id,
    action: nextIsActive ? "user.activate" : "user.deactivate",
    module: "settings",
    details: { affectedUserId: userId, nextIsActive },
  });

  revalidatePath("/configuracion");
}

export async function updateProductPricingAction(input: {
  productId: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  isActive: boolean;
  notes?: string;
  publicPrice: number;
  storePrice: number;
}) {
  const context = await requirePermissions(["settings.manage"]);
  const publicPrice = Number(input.publicPrice);
  const storePrice = Number(input.storePrice);

  if (!Number.isFinite(publicPrice) || !Number.isFinite(storePrice) || publicPrice < 0 || storePrice < 0) {
    throw new Error("Los precios deben ser numeros validos mayores o iguales a cero.");
  }

  const admin = createSupabaseAdminClient();
  const categoryName = input.category.trim() || "Sin categoria";
  const categoryInsert = await admin
    .from("product_categories")
    .upsert({ name: categoryName }, { onConflict: "name" })
    .select("id")
    .single();

  if (categoryInsert.error || !categoryInsert.data) {
    throw new Error(categoryInsert.error?.message ?? "No se pudo resolver la categoria del producto.");
  }

  const updateResult = await admin
    .from("products")
    .upsert({
      category_id: categoryInsert.data.id,
      sku: input.code,
      name: input.name,
      unit_name: input.unit,
      base_price: publicPrice,
      store_price: storePrice,
      estimated_cost: 0,
      active: input.isActive,
      code: input.code,
      category: categoryName,
      unit: input.unit,
      public_price: publicPrice,
      is_active: input.isActive,
      notes: input.notes ?? null,
    }, { onConflict: "sku" });

  if (updateResult.error) {
    throw new Error(updateResult.error.message);
  }

  await createAuditLog({
    userId: context.user.id,
    action: "product.pricing_update",
    module: "settings",
    details: {
      productId: input.productId,
      code: input.code,
      publicPrice,
      storePrice,
    },
  });

  revalidatePath("/configuracion");
}
