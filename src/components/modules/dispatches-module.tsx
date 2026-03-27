"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { customers, dispatches, products, users } from "@/lib/mock-data";
import { formatCurrency, formatDate, today } from "@/lib/format";
import { StoreDispatch } from "@/lib/types";

const statusTone = {
  draft: "neutral",
  sent: "brand",
  delivered: "success",
  partial: "warning",
  paid: "success",
} as const;

export function DispatchesModule() {
  const canCreateDispatches = useCan("dispatch.create");
  const canDeliverDispatches = useCan("dispatch.deliver");
  const [records, setRecords] = useState<StoreDispatch[]>(dispatches);
  const [form, setForm] = useState({
    date: today(),
    customerId: customers[0].id,
    productId: "prd-6",
    quantity: 6,
    paymentTerm: "credit" as StoreDispatch["paymentTerm"],
    notes: "",
  });
  const [filters, setFilters] = useState({ customerId: "all", status: "all" });

  const product = products.find((item) => item.id === form.productId) ?? products[0];
  const total = product.storePrice * Number(form.quantity || 0);
  const filtered = records.filter((dispatch) => {
    const customerPass = filters.customerId === "all" || dispatch.customerId === filters.customerId;
    const statusPass = filters.status === "all" || dispatch.status === filters.status;
    return customerPass && statusPass;
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = products.find((item) => item.id === form.productId) ?? products[0];
    const customer = customers.find((item) => item.id === form.customerId) ?? customers[0];
    const nextId = records.length + 1;
    const dueDate = form.paymentTerm === "cash" ? form.date : `${form.date.slice(0, 8)}${String(Number(form.date.slice(-2)) + customer.paymentTermDays).padStart(2, "0")}`;
    const next: StoreDispatch = {
      id: `dis-${nextId}`,
      date: form.date,
      customerId: form.customerId,
      paymentTerm: form.paymentTerm,
      status: form.paymentTerm === "cash" ? "delivered" : "sent",
      dueDate,
      deliveredBy: users[5].id,
      notes: form.notes,
      items: [{ id: `di-${nextId}`, productId: selected.id, quantity: Number(form.quantity), unitPrice: selected.storePrice, total }],
      total,
    };
    setRecords((current) => [next, ...current]);
    setForm((current) => ({ ...current, quantity: 6, notes: "" }));
  };

  const markDelivered = (dispatchId: string) => {
    setRecords((current) => current.map((dispatch) => (dispatch.id === dispatchId ? { ...dispatch, status: "delivered" } : dispatch)));
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Despachos a tiendas"
          description="Control de VT con condicion de pago, estados de entrega y base para cartera y recaudos."
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Nuevo despacho" subtitle="Trazabilidad desde la salida hasta el recaudo">
          {canCreateDispatches ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Fecha</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Tienda</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })}>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>{customer.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Producto</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
                    {products.filter((item) => item.storePrice > 0 && item.isActive).map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Cantidad</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={1} value={form.quantity} onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })} />
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Condicion de pago</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.paymentTerm} onChange={(event) => setForm({ ...form, paymentTerm: event.target.value as StoreDispatch["paymentTerm"] })}>
                  <option value="cash">Contado</option>
                  <option value="credit">Credito</option>
                </select>
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Observaciones</span>
                <textarea className="min-h-24 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
              </label>
              <div className="rounded-2xl bg-stone-50 p-4">
                <p className="text-sm text-stone-500">Valor total del despacho</p>
                <p className="mt-1 text-3xl font-semibold">{formatCurrency(total)}</p>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-strong">
                Crear despacho
              </button>
            </form>
          ) : (
            <RestrictedState title="Creacion bloqueada" description="Tu rol puede consultar despachos, pero no generar nuevos documentos." />
          )}
        </SectionCard>

        <SectionCard title="Listado de despachos" subtitle="Filtrado por tienda y estado">
          <div className="mb-4 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Filtrar por tienda</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={filters.customerId} onChange={(event) => setFilters({ ...filters, customerId: event.target.value })}>
                <option value="all">Todas</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{customer.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Estado</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
                <option value="all">Todos</option>
                <option value="sent">Enviado</option>
                <option value="delivered">Entregado</option>
                <option value="partial">Abono parcial</option>
                <option value="paid">Pagado</option>
              </select>
            </label>
          </div>
          <DataTable
            rows={filtered}
            emptyMessage="No hay despachos con los filtros actuales."
            columns={[
              { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
              { key: "tienda", header: "Tienda", render: (row) => customers.find((customer) => customer.id === row.customerId)?.name ?? row.customerId },
              { key: "detalle", header: "Detalle", render: (row) => row.items.map((item) => `${products.find((productValue) => productValue.id === item.productId)?.name} x${item.quantity}`).join(", ") },
              { key: "condicion", header: "Pago", render: (row) => (row.paymentTerm === "cash" ? "Contado" : "Credito") },
              { key: "estado", header: "Estado", render: (row) => <StatusBadge label={row.status} tone={statusTone[row.status]} /> },
              { key: "total", header: "Total", render: (row) => formatCurrency(row.total) },
              {
                key: "accion",
                header: "Accion",
                render: (row) => canDeliverDispatches ? <button type="button" onClick={() => markDelivered(row.id)} className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold">Marcar entregado</button> : <span className="text-xs text-stone-400">Sin permiso</span>,
              },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
