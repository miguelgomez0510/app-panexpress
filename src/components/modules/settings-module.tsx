import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import {
  costCenters,
  customers,
  expenseCategories,
  ingredients,
  paymentMethods,
  products,
  roles,
  suppliers,
  units,
  users,
} from "@/lib/mock-data";

export function SettingsModule() {
  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Configuracion maestra"
          description="Catalogos base para sostener la operacion y revisar precios por canal."
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard title="Productos y categorias" subtitle="Maestro comercial inicial cargado desde recetas Excel">
          <DataTable
            rows={products}
            emptyMessage="No hay productos."
            columns={[
              { key: "codigo", header: "Codigo", render: (row) => row.code ?? "Sin codigo" },
              { key: "producto", header: "Producto", render: (row) => row.name },
              { key: "categoria", header: "Categoria", render: (row) => row.category },
              { key: "unidad", header: "Unidad", render: (row) => row.unit },
              { key: "publico", header: "Publico", render: (row) => row.publicPrice },
              { key: "tienda", header: "Tienda", render: (row) => row.storePrice },
            ]}
          />
        </SectionCard>
        <SectionCard title="Insumos y unidades" subtitle="Maestro de produccion e inventario">
          <DataTable
            rows={ingredients}
            emptyMessage="No hay insumos."
            columns={[
              { key: "codigo", header: "Codigo", render: (row) => row.code },
              { key: "insumo", header: "Insumo", render: (row) => row.name },
              { key: "unidad", header: "Unidad", render: (row) => units.find((item) => item.id === row.unitId)?.name ?? row.unitId },
              { key: "proveedor", header: "Proveedor", render: (row) => suppliers.find((item) => item.id === row.supplierId)?.name ?? row.supplierId },
            ]}
          />
        </SectionCard>
        <SectionCard title="Clientes, proveedores y pagos" subtitle="Base operativa y financiera">
          <div className="space-y-5">
            <DataTable
              rows={customers}
              emptyMessage="No hay clientes."
              columns={[
                { key: "cliente", header: "Cliente / tienda", render: (row) => row.name },
                { key: "ciudad", header: "Ciudad", render: (row) => row.city },
                { key: "zona", header: "Zona", render: (row) => row.zone },
                { key: "plazo", header: "Plazo", render: (row) => `${row.paymentTermDays} dias` },
              ]}
            />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="font-semibold text-stone-900">Metodos de pago</p>
                <p className="mt-2 text-sm text-stone-600">{paymentMethods.map((method) => method.label).join(", ")}</p>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="font-semibold text-stone-900">Centros de costo</p>
                <p className="mt-2 text-sm text-stone-600">{costCenters.map((center) => center.name).join(", ")}</p>
              </div>
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Usuarios y roles" subtitle="Seguridad y permisos extensibles">
          <div className="space-y-5">
            <DataTable
              rows={users}
              emptyMessage="No hay usuarios."
              columns={[
                { key: "nombre", header: "Usuario", render: (row) => row.name },
                { key: "correo", header: "Correo", render: (row) => row.email },
                { key: "rol", header: "Rol", render: (row) => row.roleLabel },
              ]}
            />
            <DataTable
              rows={roles}
              emptyMessage="No hay roles."
              columns={[
                { key: "rol", header: "Rol", render: (row) => row.name },
                { key: "descripcion", header: "Descripcion", render: (row) => row.description },
                { key: "modulos", header: "Modulos", render: (row) => row.modules.join(", ") },
              ]}
            />
            <div className="rounded-2xl bg-stone-50 p-4">
              <p className="font-semibold text-stone-900">Categorias de gasto</p>
              <p className="mt-2 text-sm text-stone-600">{expenseCategories.map((item) => item.name).join(", ")}</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
