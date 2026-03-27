"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { cashClosings, collections, expenses, sales } from "@/lib/mock-data";
import { formatCurrency, formatDate, today } from "@/lib/format";
import { CashClosing } from "@/lib/types";

export function CashModule() {
  const canCloseCash = useCan("cash.close");
  const [records, setRecords] = useState<CashClosing[]>(cashClosings);
  const [form, setForm] = useState({
    date: today(),
    openingCash: 120000,
    otherIncome: 0,
    realCash: 0,
    notes: "",
  });

  const cashSales = sales.filter((item) => item.paymentMethod === "cash" && item.date === form.date).reduce((sum, item) => sum + item.total, 0);
  const dayCollections = collections.filter((item) => item.date === form.date && item.paymentMethod === "cash").reduce((sum, item) => sum + item.amount, 0);
  const dayExpenses = expenses.filter((item) => item.date === form.date && item.paymentMethod === "cash").reduce((sum, item) => sum + item.amount, 0);
  const theoretical = form.openingCash + cashSales + dayCollections + form.otherIncome - dayExpenses;
  const difference = form.realCash - theoretical;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: CashClosing = {
      id: `cash-${records.length + 1}`,
      date: form.date,
      openingCash: Number(form.openingCash),
      cashSales,
      collections: dayCollections,
      otherIncome: Number(form.otherIncome),
      expenses: dayExpenses,
      payments: 0,
      theoreticalCash: theoretical,
      realCash: Number(form.realCash),
      difference,
      notes: form.notes,
      createdBy: "usr-3",
    };
    setRecords((current) => [next, ...current]);
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Caja y cierre diario"
          description="Comparacion entre caja teorica y caja real con diferencias visibles y observaciones para investigacion de fugas."
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Crear cierre" subtitle="Ingresos del dia menos egresos del dia">
          {canCloseCash ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Fecha</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Caja inicial</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" value={form.openingCash} onChange={(event) => setForm({ ...form, openingCash: Number(event.target.value) })} />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Otros ingresos</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" value={form.otherIncome} onChange={(event) => setForm({ ...form, otherIncome: Number(event.target.value) })} />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Caja real</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" value={form.realCash} onChange={(event) => setForm({ ...form, realCash: Number(event.target.value) })} />
              </label>
              <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
                <p>Ventas mostrador efectivo: {formatCurrency(cashSales)}</p>
                <p>Recaudos efectivo: {formatCurrency(dayCollections)}</p>
                <p>Gastos efectivo: {formatCurrency(dayExpenses)}</p>
                <p className="mt-2 font-semibold text-stone-900">Caja teorica: {formatCurrency(theoretical)}</p>
                <p className={`font-semibold ${difference === 0 ? "text-emerald-700" : "text-rose-700"}`}>Diferencia: {formatCurrency(difference)}</p>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white">Guardar cierre</button>
            </form>
          ) : (
            <RestrictedState title="Cierre bloqueado" description="Tu rol puede ver caja, pero no crear cierres diarios." />
          )}
        </SectionCard>
        <SectionCard title="Historial de cierres" subtitle="Seguimiento diario de diferencias">
          <DataTable
            rows={records}
            emptyMessage="No hay cierres registrados."
            columns={[
              { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
              { key: "teorica", header: "Caja teorica", render: (row) => formatCurrency(row.theoreticalCash) },
              { key: "real", header: "Caja real", render: (row) => formatCurrency(row.realCash) },
              { key: "diferencia", header: "Diferencia", render: (row) => formatCurrency(row.difference) },
              { key: "observacion", header: "Observacion", render: (row) => row.notes ?? "Sin observacion" },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
