import { listAuditLogs, listManagedUsers, listRoles, requirePermissions } from "@/lib/auth";
import { listCatalogProducts } from "@/lib/catalog";
import { formatDateTime } from "@/lib/format";
import { ProductsAdminPanel } from "@/components/modules/products-admin-panel";

import {
  createUserAction,
  toggleUserStatusAction,
  updateUserRoleAction,
} from "./actions";

export default async function SettingsPage() {
  await requirePermissions(["users.view"]);
  await requirePermissions(["audit.view"]);
  const [users, roles, auditLogs] = await Promise.all([
    listManagedUsers(),
    listRoles(),
    listAuditLogs(20),
  ]);
  const products = await listCatalogProducts();

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand">ADMIN</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">Administracion de usuarios y auditoria</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
          Alta de usuarios, asignacion de rol, activacion o desactivacion y trazabilidad de eventos criticos del sistema.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="panel rounded-[30px] p-6">
          <h2 className="text-lg font-semibold text-stone-950">Crear usuario</h2>
          <p className="mt-1 text-sm text-stone-500">El usuario se crea en Supabase Auth y queda vinculado a RBAC.</p>
          <form action={createUserAction} className="mt-5 space-y-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Nombre completo</span>
              <input name="fullName" required className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Correo</span>
              <input name="email" type="email" required className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Contrasena temporal</span>
              <input name="password" type="password" required minLength={8} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Rol</span>
              <select name="roleCode" required className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
                {roles.map((role) => (
                  <option key={role.code} value={role.code}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white">
              Crear usuario
            </button>
          </form>
        </section>

        <section className="space-y-5">
          <ProductsAdminPanel initialProducts={products} />

          <div className="panel rounded-[30px] p-6">
            <h2 className="text-lg font-semibold text-stone-950">Usuarios registrados</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="px-3 py-3 font-medium">Usuario</th>
                    <th className="px-3 py-3 font-medium">Rol</th>
                    <th className="px-3 py-3 font-medium">Estado</th>
                    <th className="px-3 py-3 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-stone-100 align-top">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-stone-900">{user.fullName}</p>
                        <p className="text-stone-500">{user.email}</p>
                      </td>
                      <td className="px-3 py-4">
                        <form action={updateUserRoleAction} className="flex gap-2">
                          <input type="hidden" name="userId" value={user.id} />
                          <select name="roleCode" defaultValue={user.roleCode} className="rounded-xl border border-stone-200 bg-white px-3 py-2">
                            {roles.map((role) => (
                              <option key={role.code} value={role.code}>
                                {role.name}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="rounded-xl border border-stone-300 px-3 py-2 font-semibold text-stone-700">
                            Cambiar
                          </button>
                        </form>
                      </td>
                      <td className="px-3 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                          {user.isActive ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <form action={toggleUserStatusAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="nextIsActive" value={String(!user.isActive)} />
                          <button type="submit" className="rounded-xl border border-stone-300 px-3 py-2 font-semibold text-stone-700">
                            {user.isActive ? "Desactivar" : "Activar"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel rounded-[30px] p-6">
            <h2 className="text-lg font-semibold text-stone-950">Auditoria reciente</h2>
            <div className="mt-5 space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="rounded-2xl bg-stone-50 px-4 py-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-stone-900">{log.action}</p>
                      <p className="text-stone-500">{log.module}</p>
                    </div>
                    <p className="text-stone-500">{formatDateTime(log.created_at)}</p>
                  </div>
                  <p className="mt-2 break-all text-stone-600">user_id: {log.user_id}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
