"use client";

import { useState } from "react";

import { useCan } from "@/components/auth/auth-provider";
import { DataTable } from "@/components/ui/data-table";
import { ExportButton } from "@/components/ui/export-button";
import { ModuleHeader } from "@/components/ui/module-header";
import { RestrictedState } from "@/components/ui/restricted-state";
import { SectionCard } from "@/components/ui/section-card";
import { costCenters, expenseCategories, expenses, paymentMethods } from "@/lib/mock-data";
import { formatCurrency, formatDate, today } from "@/lib/format";
import { Expense } from "@/lib/types";

export function ExpensesModule() {
  const canCreateExpenses = useCan("expenses.create");
  const [records, setRecords] = useState<Expense[]>(expenses);
  const [filters, setFilters] = useState({ categoryId: "all", costCenterId: "all" });
  const [form, setForm] = useState({
    date: today(),
    categoryId: expenseCategories[0].id,
    subcategory: "",
    description: "",
    costCenterId: costCenters[0].id,
    amount: 0,
    paymentMethod: "transfer" as Expense["paymentMethod"],
  });

  const filtered = records.filter((expense) => {
    const categoryPass = filters.categoryId === "all" || expense.categoryId === filters.categoryId;
    const centerPass = filters.costCenterId === "all" || expense.costCenterId === filters.costCenterId;
    return categoryPass && centerPass;
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Expense = { id: `exp-${records.length + 1}`, ...form, amount: Number(form.amount) };
    setRecords((current) => [next, ...current]);
    setForm((current) => ({ ...current, description: "", subcategory: "", amount: 0 }));
  };

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Gastos y egresos"
          description="Registro disciplinado por categoria, centro de costo y metodo de pago para consolidar el gasto real del negocio."
          action={<ExportButton fileName="gastos.csv" rows={filtered.map((item) => ({ fecha: item.date, descripcion: item.description, valor: item.amount }))} />}
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
        <SectionCard title="Registrar egreso" subtitle="Cada gasto debe quedar clasificado">
          {canCreateExpenses ? (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Fecha</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Categoria</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>
                    {expenseCategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Centro de costo</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.costCenterId} onChange={(event) => setForm({ ...form, costCenterId: event.target.value })}>
                    {costCenters.map((center) => (
                      <option key={center.id} value={center.id}>{center.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-stone-700">Descripcion</span>
                <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Valor</span>
                  <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="number" value={form.amount} onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })} />
                </label>
                <label className="space-y-2 text-sm">
                  <span className="font-medium text-stone-700">Metodo de pago</span>
                  <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={form.paymentMethod} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value as Expense["paymentMethod"] })}>
                    {paymentMethods.filter((method) => method.code !== "credit").map((method) => (
                      <option key={method.code} value={method.code}>{method.label}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" className="w-full rounded-2xl bg-brand px-4 py-3 font-semibold text-white">Guardar gasto</button>
            </form>
          ) : (
            <RestrictedState title="Registro bloqueado" description="Tu rol solo tiene acceso de consulta a gastos." />
          )}
        </SectionCard>

        <SectionCard title="Listado de gastos" subtitle="Filtrado por categoria y centro de costo">
          <div className="mb-4 grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Categoria</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={filters.categoryId} onChange={(event) => setFilters({ ...filters, categoryId: event.target.value })}>
                <option value="all">Todas</option>
                {expenseCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-stone-700">Centro de costo</span>
              <select className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" value={filters.costCenterId} onChange={(event) => setFilters({ ...filters, costCenterId: event.target.value })}>
                <option value="all">Todos</option>
                {costCenters.map((center) => (
                  <option key={center.id} value={center.id}>{center.name}</option>
                ))}
              </select>
            </label>
          </div>
          <DataTable
            rows={filtered}
            emptyMessage="No hay gastos con los filtros actuales."
            columns={[
              { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
              { key: "categoria", header: "Categoria", render: (row) => expenseCategories.find((category) => category.id === row.categoryId)?.name ?? row.categoryId },
              { key: "descripcion", header: "Descripcion", render: (row) => row.description },
              { key: "centro", header: "Centro de costo", render: (row) => costCenters.find((center) => center.id === row.costCenterId)?.name ?? row.costCenterId },
              { key: "metodo", header: "Pago", render: (row) => paymentMethods.find((method) => method.code === row.paymentMethod)?.label ?? row.paymentMethod },
              { key: "valor", header: "Valor", render: (row) => formatCurrency(row.amount) },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
