"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { ingredients, purchases, suppliers, units } from "@/lib/mock-data";
import { formatCurrency, formatDate, today } from "@/lib/format";
import { Purchase } from "@/lib/types";

export function PurchasesModule() {
  const canCreatePurchases = useCan("purchases.create");
  const [records, setRecords] = useState<Purchase[]>(purchases);
  const [form, setForm] = useState({
    date: today(),
    supplierId: suppliers[0].id,
    ingredientId: ingredients[0].id,
    quantity: 10,
    unitCost: 3000,
    notes: "",
  });
  const total = Number(form.quantity) * Number(form.unitCost);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextId = records.length + 1;
    const next: Purchase = {
      id: `pur-${nextId}`,
      date: form.date,
      supplierId: form.supplierId,
      notes: form.notes,
      items: [{ id: `pi-${nextId}`, ingredientId: form.ingredientId, quantity: Number(form.quantity), unitCost: Number(form.unitCost), total }],
      total,
    };
    setRecords((current) => [next, ...current]);
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Compras"
          description="Registro de entradas de materia prima con proveedor, cantidades y costo unitario para alimentar inventario y costo promedio."
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Registrar compra" subtitle="Entrada basica de inventario">
          {canCreatePurchases ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Fecha</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Proveedor</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.supplierId} onChange={(event) => setForm({ ...form, supplierId: event.target.value })}>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Insumo</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.ingredientId} onChange={(event) => setForm({ ...form, ingredientId: event.target.value })}>
                  {ingredients.map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>{ingredient.name}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Cantidad</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={0} value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Costo unitario</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={0} value={form.unitCost} onChange={(event) => setForm({ ...form, unitCost: Number(event.target.value) })} />
                </label>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="text-sm text-stone-500">Total</p>
                <p className="mt-1 text-3xl font-semibold">{formatCurrency(total)}</p>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white">Guardar compra</button>
            </form>
          ) : (
            <RestrictedState title="Compras bloqueadas" description="Tu rol solo puede consultar el historial de compras." />
          )}
        </SectionCard>
        <SectionCard title="Historial de compras" subtitle="Entradas recientes">
          <DataTable
            rows={records}
            emptyMessage="No hay compras registradas."
            columns={[
              { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
              { key: "proveedor", header: "Proveedor", render: (row) => suppliers.find((supplier) => supplier.id === row.supplierId)?.name ?? row.supplierId },
              { key: "insumo", header: "Detalle", render: (row) => row.items.map((item) => `${ingredients.find((ingredientValue) => ingredientValue.id === item.ingredientId)?.name} ${item.quantity} ${units.find((unitValue) => unitValue.id === ingredients.find((value) => value.id === item.ingredientId)?.unitId)?.shortName}`).join(", ") },
              { key: "total", header: "Total", render: (row) => formatCurrency(row.total) },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
