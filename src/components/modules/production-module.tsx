"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { products, productions } from "@/lib/mock-data";
import { formatDate, formatNumber, today } from "@/lib/format";
import { ProductionRecord } from "@/lib/types";

export function ProductionModule() {
  const canCreateProduction = useCan("production.create");
  const [records, setRecords] = useState<ProductionRecord[]>(productions);
  const [form, setForm] = useState({
    date: today(),
    shift: "Manana",
    responsible: "Jhon Arias",
    productId: products[0].id,
    quantity: 100,
    waste: 3,
    notes: "",
  });
  const [dateFilter, setDateFilter] = useState(today());
  const filtered = records.filter((item) => item.date === dateFilter);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: ProductionRecord = {
      id: `pro-${records.length + 1}`,
      date: form.date,
      shift: form.shift,
      responsible: form.responsible,
      productId: form.productId,
      quantity: Number(form.quantity),
      waste: Number(form.waste),
      notes: form.notes,
    };
    setRecords((current) => [next, ...current]);
    setDateFilter(form.date);
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Produccion diaria"
          description="Registro operativo por turno y responsable con trazabilidad de cantidades producidas y merma reportada."
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Registrar produccion" subtitle="Seguimiento diario por producto">
          {canCreateProduction ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Fecha</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Turno</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.shift} onChange={(event) => setForm({ ...form, shift: event.target.value })}>
                    <option>Manana</option>
                    <option>Tarde</option>
                    <option>Noche</option>
                  </select>
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Producto</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>{product.name}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Cantidad producida</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={1} value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Merma</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={0} value={form.waste} onChange={(event) => setForm({ ...form, waste: Number(event.target.value) })} />
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Responsable</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.responsible} onChange={(event) => setForm({ ...form, responsible: event.target.value })} />
              </label>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-strong">
                Guardar produccion
              </button>
            </form>
          ) : (
            <RestrictedState title="Registro bloqueado" description="Tu rol puede consultar produccion, pero no registrar nuevos lotes." />
          )}
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Resumen de productividad" subtitle="Comparativo diario rapido">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="text-sm text-stone-500">Produccion filtrada</p>
                <p className="mt-1 text-2xl font-semibold">{formatNumber(filtered.reduce((sum, item) => sum + item.quantity, 0))}</p>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="text-sm text-stone-500">Merma filtrada</p>
                <p className="mt-1 text-2xl font-semibold">{formatNumber(filtered.reduce((sum, item) => sum + item.waste, 0))}</p>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Fecha</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
              </label>
            </div>
          </SectionCard>
          <SectionCard title="Historial" subtitle="Consulta por fecha y producto">
            <DataTable
              rows={filtered}
              emptyMessage="No hay produccion para la fecha seleccionada."
              columns={[
                { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
                { key: "turno", header: "Turno", render: (row) => row.shift },
                { key: "producto", header: "Producto", render: (row) => products.find((productValue) => productValue.id === row.productId)?.name ?? row.productId },
                { key: "cantidad", header: "Cantidad", render: (row) => formatNumber(row.quantity) },
                { key: "merma", header: "Merma", render: (row) => formatNumber(row.waste) },
                { key: "responsable", header: "Responsable", render: (row) => row.responsible },
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
