"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ExportButton } from "@/components/ui/export-button";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { formatCurrency, formatDate, today } from "@/lib/format";
import { paymentMethods, products, sales, users } from "@/lib/mock-data";
import { Sale } from "@/lib/types";

export function SalesModule() {
  const canCreateSales = useCan("sales.create");
  const [records, setRecords] = useState<Sale[]>(sales);
  const [dateFilter, setDateFilter] = useState(today());
  const [form, setForm] = useState({
    date: today(),
    productId: products[0].id,
    quantity: 1,
    paymentMethod: paymentMethods[0].code,
    sellerId: users[2].id,
    notes: "",
  });

  const product = products.find((item) => item.id === form.productId) ?? products[0];
  const total = product.publicPrice * Number(form.quantity || 0);
  const filtered = records.filter((sale) => sale.date === dateFilter);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = products.find((item) => item.id === form.productId) ?? products[0];
    const nextId = records.length + 1;
    const next: Sale = {
      id: `sale-${nextId}`,
      date: form.date,
      sellerId: form.sellerId,
      paymentMethod: form.paymentMethod,
      notes: form.notes,
      items: [{ id: `si-${nextId}`, productId: selected.id, quantity: Number(form.quantity), unitPrice: selected.publicPrice, total: selected.publicPrice * Number(form.quantity) }],
      total: selected.publicPrice * Number(form.quantity),
    };
    setRecords((current) => [next, ...current]);
    setDateFilter(form.date);
    setForm((current) => ({ ...current, quantity: 1, notes: "" }));
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Ventas mostrador"
          description="Registro rapido de ventas VP con el precio publico por defecto y consulta por fecha."
          action={<ExportButton fileName="ventas-mostrador.csv" rows={filtered.map((sale) => ({ fecha: sale.date, total: sale.total, metodo: sale.paymentMethod }))} />}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Registrar venta" subtitle="El sistema toma publicPrice por defecto para mostrador">
          {canCreateSales ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Fecha</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Vendedor</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.sellerId} onChange={(event) => setForm({ ...form, sellerId: event.target.value })}>
                    {users.filter((user) => user.roleLabel.includes("Cajero") || user.roleLabel.includes("Administrador")).map((user) => (
                      <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Producto</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
                  {products.filter((item) => item.publicPrice > 0 && item.isActive).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Cantidad</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={1} value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Metodo de pago</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value as Sale["paymentMethod"] })}>
                    {paymentMethods.filter((method) => method.code !== "credit").map((method) => (
                      <option key={method.code} value={method.code}>{method.label}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Observaciones</span>
                <textarea className="min-h-24 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
              </label>
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="text-sm text-stone-500">Total con precio publico</p>
                <p className="mt-1 text-3xl font-semibold">{formatCurrency(total)}</p>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-strong">
                Guardar venta
              </button>
            </form>
          ) : (
            <RestrictedState title="Registro bloqueado" description="Tu rol puede consultar ventas, pero no crear nuevas ventas de mostrador." />
          )}
        </SectionCard>

        <SectionCard title="Historial del dia" subtitle="Filtrado por fecha y listo para exportar">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="text-sm">
              <span className="mb-2 block font-medium text-stone-700">Filtrar fecha</span>
              <input className="rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
            </label>
            <div className="rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-600">
              {filtered.length} ventas | {formatCurrency(filtered.reduce((sum, sale) => sum + sale.total, 0))}
            </div>
          </div>
          <DataTable
            rows={filtered}
            emptyMessage="No hay ventas para la fecha seleccionada."
            columns={[
              { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
              { key: "productos", header: "Productos", render: (row) => row.items.map((item) => `${products.find((productValue) => productValue.id === item.productId)?.name} x${item.quantity}`).join(", ") },
              { key: "metodo", header: "Pago", render: (row) => paymentMethods.find((method) => method.code === row.paymentMethod)?.label ?? row.paymentMethod },
              { key: "vendedor", header: "Vendedor", render: (row) => users.find((user) => user.id === row.sellerId)?.name ?? row.sellerId },
              { key: "total", header: "Total", render: (row) => formatCurrency(row.total) },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
