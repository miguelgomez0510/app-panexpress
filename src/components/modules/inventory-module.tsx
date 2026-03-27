"use client";

import { useState } from "react";

import { useCanAny } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ingredients, inventoryAdjustments, suppliers, units } from "@/lib/mock-data";
import { formatCurrency, formatDate, formatNumber, today } from "@/lib/format";

export function InventoryModule() {
  const canAdjustInventory = useCanAny(["inventory.adjust", "inventory.manage"]);
  const [adjustments, setAdjustments] = useState(inventoryAdjustments);
  const [form, setForm] = useState({
    date: today(),
    ingredientId: ingredients[0].id,
    quantityDelta: -1,
    reason: "",
    responsible: "Natalia Rueda",
  });
  const critical = ingredients.filter((item) => item.currentStock <= item.minStock);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAdjustments((current) => [{ id: `adj-${current.length + 1}`, ...form }, ...current]);
    setForm((current) => ({ ...current, quantityDelta: -1, reason: "" }));
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Inventario de insumos"
          description="Vista del stock actual, costos promedio, minimos de reposicion y ajustes justificados para sostener trazabilidad basica."
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="Stock actual" subtitle="Alertas de inventario bajo y proveedor principal">
          <DataTable
            rows={ingredients}
            emptyMessage="No hay insumos cargados."
            columns={[
              { key: "codigo", header: "Codigo", render: (row) => row.code },
              { key: "insumo", header: "Insumo", render: (row) => row.name },
              { key: "unidad", header: "Unidad", render: (row) => units.find((unit) => unit.id === row.unitId)?.shortName ?? row.unitId },
              { key: "costo", header: "Costo prom.", render: (row) => formatCurrency(row.averageCost) },
              { key: "stock", header: "Stock", render: (row) => formatNumber(row.currentStock) },
              { key: "minimo", header: "Stock minimo", render: (row) => formatNumber(row.minStock) },
              { key: "proveedor", header: "Proveedor", render: (row) => suppliers.find((supplier) => supplier.id === row.supplierId)?.name ?? row.supplierId },
              { key: "estado", header: "Estado", render: (row) => <StatusBadge label={row.currentStock <= row.minStock ? "Critico" : "Estable"} tone={row.currentStock <= row.minStock ? "warning" : "success"} /> },
            ]}
          />
        </SectionCard>
        <div className="space-y-5">
          <SectionCard title="Alertas" subtitle="Reposicion inmediata sugerida">
            <div className="space-y-3">
              {critical.map((item) => (
                <div key={item.id} className="rounded-2xl bg-amber-50 p-4">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-stone-600">Stock {formatNumber(item.currentStock)} / minimo {formatNumber(item.minStock)}</p>
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard title="Ajuste manual" subtitle="Solo con motivo y responsable">
            {canAdjustInventory ? (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Fecha</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Insumo</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.ingredientId} onChange={(event) => setForm({ ...form, ingredientId: event.target.value })}>
                    {ingredients.map((ingredient) => (
                      <option key={ingredient.id} value={ingredient.id}>{ingredient.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Cantidad ajuste</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" value={form.quantityDelta} onChange={(event) => setForm({ ...form, quantityDelta: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Motivo</span>
                  <textarea className="min-h-24 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
                </label>
                <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white">Guardar ajuste</button>
              </form>
            ) : (
              <RestrictedState title="Ajustes bloqueados" description="Tu rol puede ver inventario, pero no ejecutar ajustes manuales." />
            )}
          </SectionCard>
          <SectionCard title="Historial de ajustes" subtitle="Ultimos movimientos manuales">
            <DataTable
              rows={adjustments}
              emptyMessage="No hay ajustes registrados."
              columns={[
                { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
                { key: "insumo", header: "Insumo", render: (row) => ingredients.find((ingredient) => ingredient.id === row.ingredientId)?.name ?? row.ingredientId },
                { key: "delta", header: "Ajuste", render: (row) => formatNumber(row.quantityDelta) },
                { key: "motivo", header: "Motivo", render: (row) => row.reason },
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
