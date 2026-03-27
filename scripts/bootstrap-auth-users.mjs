import fs from "node:fs";
import path from "node:path";

import { createClient } from "@supabase/supabase-js";

const envPath = path.resolve(process.cwd(), ".env.local");

if (fs.existsSync(envPath)) {
  const envLines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

  for (const line of envLines) {
    if (!line || line.startsWith("#") || !line.includes("=")) {
      continue;
    }

    const [name, ...rest] = line.split("=");
    const value = rest.join("=");

    if (name && value && !process.env[name]) {
      process.env[name] = value;
    }
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
  throw new Error("Missing Supabase environment variables in .env.local.");
}

const PASSWORD = "Panexpress2026!";

const roleMatrix = {
  ADMIN: [
    "dashboard.view",
    "sales.view",
    "sales.view_own",
    "sales.create",
    "expenses.view",
    "expenses.create",
    "inventory.view",
    "inventory.manage",
    "inventory.adjust",
    "production.view",
    "production.create",
    "dispatch.view",
    "dispatch.create",
    "dispatch.deliver",
    "reports.view",
    "cash.view",
    "cash.close",
    "collections.view",
    "collections.create",
    "receivables.view",
    "purchases.view",
    "purchases.create",
    "users.view",
    "users.create",
    "users.assign_role",
    "users.deactivate",
    "settings.manage",
    "audit.view",
  ],
  GERENCIA: [
    "dashboard.view",
    "sales.view",
    "expenses.view",
    "inventory.view",
    "production.view",
    "dispatch.view",
    "collections.view",
    "receivables.view",
    "reports.view",
    "cash.view",
  ],
  CAJERO: ["sales.view_own", "sales.create", "cash.view", "cash.close"],
  PRODUCCION: ["production.view", "production.create"],
  BODEGA: ["inventory.view", "inventory.manage", "inventory.adjust", "purchases.view", "purchases.create"],
  REPARTIDOR: ["dispatch.view", "dispatch.deliver", "collections.view", "collections.create"],
  CONTABILIDAD: ["expenses.view", "expenses.create", "cash.view", "collections.view", "receivables.view", "reports.view"],
};

const roleDescriptions = {
  ADMIN: "Acceso total, usuarios, configuracion y auditoria.",
  GERENCIA: "Control ejecutivo con acceso de consulta al negocio.",
  CAJERO: "Ventas de mostrador y cierre de caja propio.",
  PRODUCCION: "Registro operativo de produccion y merma.",
  BODEGA: "Compras, inventario y ajustes controlados.",
  REPARTIDOR: "Despachos asignados, entregas y recaudos basicos.",
  CONTABILIDAD: "Gastos, caja, cartera y reportes financieros.",
};

const baseUsers = [
  { email: "admin@panexpress.com", fullName: "Administrador Pan Express", roleCode: "ADMIN" },
  { email: "gerencia@panexpress.com", fullName: "Gerencia Pan Express", roleCode: "GERENCIA" },
  { email: "cajero@panexpress.com", fullName: "Cajero Pan Express", roleCode: "CAJERO" },
  { email: "produccion@panexpress.com", fullName: "Produccion Pan Express", roleCode: "PRODUCCION" },
  { email: "bodega@panexpress.com", fullName: "Bodega Pan Express", roleCode: "BODEGA" },
  { email: "repartidor@panexpress.com", fullName: "Repartidor Pan Express", roleCode: "REPARTIDOR" },
  { email: "contabilidad@panexpress.com", fullName: "Contabilidad Pan Express", roleCode: "CONTABILIDAD" },
];

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const anon = createClient(supabaseUrl, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function buildRoleMetadata(roleCode, isActive = true) {
  return {
    role: roleCode,
    role_name: roleCode,
    role_description: roleDescriptions[roleCode],
    permissions: roleMatrix[roleCode],
    is_active: isActive,
  };
}

function isMissingSchemaError(error) {
  if (!error?.message) {
    return false;
  }

  const message = error.message.toLowerCase();
  return error.code === "PGRST205" || message.includes("schema cache") || message.includes("does not exist");
}

async function listAllUsers() {
  const users = [];
  let page = 1;

  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });

    if (error) {
      throw error;
    }

    users.push(...(data.users || []));

    if (!data.users || data.users.length < 200) {
      break;
    }

    page += 1;
  }

  return users;
}

async function trySyncDatabaseUser(user) {
  const roleLookup = await admin.from("roles").select("id").eq("code", user.roleCode).single();

  if (roleLookup.error) {
    if (isMissingSchemaError(roleLookup.error)) {
      return { mode: "auth_metadata_only" };
    }

    throw roleLookup.error;
  }

  const roleId = roleLookup.data.id;

  const userUpsert = await admin.from("users").upsert({
    id: user.id,
    full_name: user.fullName,
    email: user.email,
    is_active: true,
  });

  if (userUpsert.error) {
    throw userUpsert.error;
  }

  const deactivateCurrent = await admin
    .from("user_roles")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("is_active", true);

  if (deactivateCurrent.error && !isMissingSchemaError(deactivateCurrent.error)) {
    throw deactivateCurrent.error;
  }

  const roleInsert = await admin.from("user_roles").upsert(
    {
      user_id: user.id,
      role_id: roleId,
      is_active: true,
    },
    { onConflict: "user_id,role_id" },
  );

  if (roleInsert.error) {
    throw roleInsert.error;
  }

  return { mode: "database_and_auth" };
}

async function verifyLogin(email) {
  const { data, error } = await anon.auth.signInWithPassword({
    email,
    password: PASSWORD,
  });

  if (data.session) {
    await anon.auth.signOut();
  }

  return {
    ok: !error,
    error: error?.message ?? null,
    userId: data.user?.id ?? null,
  };
}

async function main() {
  const existingUsers = await listAllUsers();
  const summary = [];

  for (const baseUser of baseUsers) {
    const existing = existingUsers.find(
      (user) => (user.email || "").toLowerCase() === baseUser.email,
    );

    let authUser = existing;
    let action = "updated";

    if (existing) {
      const updateResult = await admin.auth.admin.updateUserById(existing.id, {
        email: baseUser.email,
        password: PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: baseUser.fullName },
        app_metadata: buildRoleMetadata(baseUser.roleCode, true),
      });

      if (updateResult.error || !updateResult.data.user) {
        throw new Error(updateResult.error?.message ?? `Unable to update ${baseUser.email}.`);
      }

      authUser = updateResult.data.user;
    } else {
      action = "created";
      const createResult = await admin.auth.admin.createUser({
        email: baseUser.email,
        password: PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: baseUser.fullName },
        app_metadata: buildRoleMetadata(baseUser.roleCode, true),
      });

      if (createResult.error || !createResult.data.user) {
        throw new Error(createResult.error?.message ?? `Unable to create ${baseUser.email}.`);
      }

      authUser = createResult.data.user;
    }

    const syncResult = await trySyncDatabaseUser({
      id: authUser.id,
      email: baseUser.email,
      fullName: baseUser.fullName,
      roleCode: baseUser.roleCode,
    });

    const loginResult = await verifyLogin(baseUser.email);

    summary.push({
      email: baseUser.email,
      roleCode: baseUser.roleCode,
      action,
      authUserId: authUser.id,
      persistenceMode: syncResult.mode,
      loginOk: loginResult.ok,
      loginError: loginResult.error,
    });
  }

  console.log(JSON.stringify({ password: PASSWORD, users: summary }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
