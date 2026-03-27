import { listAuditLogs, listManagedUsers, listRoles, requirePermissions } from "@/lib/auth";
import { listCatalogProducts } from "@/lib/catalog";
import { formatDateTime } from "@/lib/format";
import { ProductsAdminPanel } from "@/components/modules/products-admin-panel";
import { FormSection } from "@/components/ui/form-section";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";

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
        <ModuleHeader
          title="Administracion y auditoria"
          description="Gestion de usuarios, roles y trazabilidad del sistema con una vista operativa mas limpia."
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Crear usuario" subtitle="Alta rapida en Auth y RBAC">
          <form action={createUserAction} className="space-y-4">
            <FormSection title="Datos base" description="Informacion principal para el acceso.">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Nombre completo</span>
                <input name="fullName" required className="w-full rounded-2xl px-4 py-3" />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Correo</span>
                <input name="email" type="email" required className="w-full rounded-2xl px-4 py-3" />
              </label>
            </FormSection>
            <FormSection title="Acceso" description="Credenciales y rol inicial.">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Contrasena temporal</span>
                <input name="password" type="password" required minLength={8} className="w-full rounded-2xl px-4 py-3" />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Rol</span>
                <select name="roleCode" required className="w-full rounded-2xl px-4 py-3">
                  {roles.map((role) => (
                    <option key={role.code} value={role.code}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </label>
            </FormSection>
            <button type="submit" className="w-full rounded-2xl bg-stone-950 px-4 py-3 font-semibold text-[#f7e7bf] hover:bg-stone-900">
              Crear usuario
            </button>
          </form>
        </SectionCard>

        <section className="space-y-5">
          <ProductsAdminPanel initialProducts={products} />

          <SectionCard title="Usuarios registrados" subtitle="Consulta, rol y estado en una sola vista">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[rgba(32,26,18,0.08)] text-stone-500">
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Usuario</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Rol</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Estado</th>
                    <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-[rgba(32,26,18,0.06)] align-top">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-stone-900">{user.fullName}</p>
                        <p className="text-stone-500">{user.email}</p>
                      </td>
                      <td className="px-3 py-4">
                        <form action={updateUserRoleAction} className="flex flex-wrap gap-2">
                          <input type="hidden" name="userId" value={user.id} />
                          <select name="roleCode" defaultValue={user.roleCode} className="rounded-xl px-3 py-2">
                            {roles.map((role) => (
                              <option key={role.code} value={role.code}>
                                {role.name}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="rounded-xl border border-[rgba(32,26,18,0.12)] bg-white px-3 py-2 font-semibold text-stone-700 hover:border-brand">
                            Cambiar
                          </button>
                        </form>
                      </td>
                      <td className="px-3 py-4">
                        <StatusBadge label={user.isActive ? "Activo" : "Inactivo"} tone={user.isActive ? "success" : "danger"} />
                      </td>
                      <td className="px-3 py-4">
                        <form action={toggleUserStatusAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="nextIsActive" value={String(!user.isActive)} />
                          <button type="submit" className="rounded-xl border border-[rgba(32,26,18,0.12)] bg-white px-3 py-2 font-semibold text-stone-700 hover:border-brand">
                            {user.isActive ? "Desactivar" : "Activar"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Auditoria reciente" subtitle="Eventos criticos del sistema">
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="rounded-2xl border border-[rgba(32,26,18,0.08)] bg-[#fcfaf5] px-4 py-4 text-sm">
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
          </SectionCard>
        </section>
      </div>
    </div>
  );
}
