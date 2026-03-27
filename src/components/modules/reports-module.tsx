"use client";

import { useState } from "react";

import { DataTable } from "@/components/ui/data-table";
import { ExportButton } from "@/components/ui/export-button";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import { collections, customers, dispatches, expenses, ingredients, products, productions, sales } from "@/lib/mock-data";
import { formatCurrency, formatNumber, today } from "@/lib/format";
import { ReportRow } from "@/lib/types";

export function ReportsModule() {
  const [range, setRange] = useState({ from: "2026-03-01", to: today() });

  const salesByProduct = products
    .map((product) => {
      const amount = sales.flatMap((sale) => sale.items).filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.total, 0);
      return { producto: product.name, ventas: amount };
    })
    .filter((item) => item.ventas > 0);

  const reports: { id: string; title: string; rows: ReportRow[] }[] = [
    { id: "ventas-canal", title: "Ventas por canal", rows: [{ canal: "Mostrador", valor: sales.reduce((sum, sale) => sum + sale.total, 0) }, { canal: "Tiendas", valor: dispatches.reduce((sum, dispatch) => sum + dispatch.total, 0) }] },
    { id: "ventas-producto", title: "Ventas por producto", rows: salesByProduct },
    { id: "ventas-tienda", title: "Ventas por tienda", rows: customers.map((customer) => ({ tienda: customer.name, valor: dispatches.filter((dispatch) => dispatch.customerId === customer.id).reduce((sum, dispatch) => sum + dispatch.total, 0) })) },
    { id: "gastos-categoria", title: "Gastos por categoría", rows: expenses.map((expense) => ({ fecha: expense.date, descripcion: expense.description, valor: expense.amount })) },
    { id: "produccion", title: "Producción por fecha", rows: productions.map((record) => ({ fecha: record.date, producto: products.find((product) => product.id === record.productId)?.name ?? record.productId, cantidad: record.quantity, merma: record.waste })) },
    { id: "cartera", title: "Cartera pendiente", rows: dispatches.map((dispatch) => ({ despacho: dispatch.id, tienda: customers.find((customer) => customer.id === dispatch.customerId)?.name ?? dispatch.customerId, saldo: Math.max(dispatch.total - collections.filter((item) => item.dispatchId === dispatch.id).reduce((sum, item) => sum + item.amount, 0), 0) })) },
    { id: "inventario", title: "Inventario actual", rows: ingredients.map((ingredient) => ({ insumo: ingredient.name, stock: ingredient.currentStock, minimo: ingredient.minStock })) },
  ];

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Reportes"
          description="Exportables básicos para ventas, operación, gastos, cartera, inventario y caja, con filtros por rango de fechas listos para crecer."
        />
      </div>
      <SectionCard title="Filtro general" subtitle="La V1 deja preparado el rango común para futuros queries en Supabase">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-stone-700">Desde</span>
            <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={range.from} onChange={(event) => setRange({ ...range, from: event.target.value })} />
          </label>
          <label className="space-y-2 text-sm">
            <span className="font-medium text-stone-700">Hasta</span>
            <input className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" type="date" value={range.to} onChange={(event) => setRange({ ...range, to: event.target.value })} />
          </label>
          <div className="rounded-2xl bg-stone-50 p-4">
            <p className="text-sm text-stone-500">Corte actual</p>
            <p className="mt-1 text-lg font-semibold">{range.from} a {range.to}</p>
          </div>
        </div>
      </SectionCard>
      <div className="grid gap-5 xl:grid-cols-2">
        {reports.map((report) => (
          <SectionCard key={report.id} title={report.title} subtitle="Vista resumida y exportable">
            <div className="mb-4 flex justify-end">
              <ExportButton fileName={`${report.id}.csv`} rows={report.rows} />
            </div>
            <DataTable
              rows={report.rows}
              emptyMessage="No hay datos para este reporte."
              columns={Object.keys(report.rows[0] ?? {}).map((key) => ({
                key,
                header: key[0].toUpperCase() + key.slice(1),
                render: (row: ReportRow) => {
                  const value = row[key];
                  if (typeof value === "number") {
                    return key === "cantidad" || key === "merma" || key === "stock" || key === "minimo" ? formatNumber(value) : formatCurrency(value);
                  }
                  return String(value);
                },
              }))}
            />
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
