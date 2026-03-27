"use client";

import { useMemo, useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { collections, customers, dispatches, paymentMethods } from "@/lib/mock-data";
import { formatCurrency, today } from "@/lib/format";
import { Collection } from "@/lib/types";

export function CollectionsModule() {
  const canCreateCollections = useCan("collections.create");
  const [records, setRecords] = useState<Collection[]>(collections);
  const [form, setForm] = useState({
    date: today(),
    dispatchId: dispatches[1].id,
    amount: 50000,
    paymentMethod: "cash" as Collection["paymentMethod"],
    notes: "",
  });

  const dispatch = dispatches.find((item) => item.id === form.dispatchId) ?? dispatches[0];
  const customer = customers.find((item) => item.id === dispatch.customerId) ?? customers[0];
  const balances = useMemo(
    () =>
      dispatches.map((dispatchItem) => {
        const paid = records.filter((record) => record.dispatchId === dispatchItem.id).reduce((sum, record) => sum + record.amount, 0);
        return {
          ...dispatchItem,
          customerName: customers.find((item) => item.id === dispatchItem.customerId)?.name ?? dispatchItem.customerId,
          paid,
          pending: Math.max(dispatchItem.total - paid, 0),
        };
      }),
    [records],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Collection = {
      id: `col-${records.length + 1}`,
      date: form.date,
      customerId: customer.id,
      dispatchId: form.dispatchId,
      amount: Number(form.amount),
      paymentMethod: form.paymentMethod,
      notes: form.notes,
    };
    setRecords((current) => [next, ...current]);
    setForm((current) => ({ ...current, amount: 50000, notes: "" }));
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Recaudos"
          description="Registro de pagos totales o parciales asociados a despachos de tiendas para actualizar saldos y seguimiento de cartera."
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Registrar recaudo" subtitle="Abono o pago completo">
          {canCreateCollections ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Fecha</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Despacho</span>
                <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.dispatchId} onChange={(event) => setForm({ ...form, dispatchId: event.target.value })}>
                  {dispatches.map((item) => (
                    <option key={item.id} value={item.id}>{item.id} | {customers.find((customerItem) => customerItem.id === item.customerId)?.name}</option>
                  ))}
                </select>
              </label>
              <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
                <p className="font-semibold text-stone-900">{customer.name}</p>
                <p>Total despacho: {formatCurrency(dispatch.total)}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Valor pagado</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" min={0} value={form.amount} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Metodo</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value as Collection["paymentMethod"] })}>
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
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-strong">
                Guardar recaudo
              </button>
            </form>
          ) : (
            <RestrictedState title="Registro bloqueado" description="Tu rol puede ver recaudos, pero no registrar pagos nuevos." />
          )}
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Estado por despacho" subtitle="Saldo pendiente actualizado con recaudos registrados">
            <DataTable
              rows={balances}
              emptyMessage="No hay despachos para conciliar."
              columns={[
                { key: "doc", header: "Documento", render: (row) => row.id },
                { key: "tienda", header: "Tienda", render: (row) => row.customerName },
                { key: "total", header: "Valor total", render: (row) => formatCurrency(row.total) },
                { key: "abonado", header: "Abonado", render: (row) => formatCurrency(row.paid) },
                { key: "saldo", header: "Saldo", render: (row) => formatCurrency(row.pending) },
              ]}
            />
          </SectionCard>
          <SectionCard title="Historial de recaudos" subtitle="Pagos recibidos por tienda y documento">
            <DataTable
              rows={records}
              emptyMessage="No hay recaudos registrados."
              columns={[
                { key: "fecha", header: "Fecha", render: (row) => row.date },
                { key: "tienda", header: "Tienda", render: (row) => customers.find((item) => item.id === row.customerId)?.name ?? row.customerId },
                { key: "documento", header: "Despacho", render: (row) => row.dispatchId },
                { key: "metodo", header: "Metodo", render: (row) => paymentMethods.find((method) => method.code === row.paymentMethod)?.label ?? row.paymentMethod },
                { key: "valor", header: "Valor", render: (row) => formatCurrency(row.amount) },
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
