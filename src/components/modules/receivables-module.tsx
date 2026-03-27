import { DataTable } from "@/components/ui/data-table";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { collections, customers, dispatches } from "@/lib/mock-data";
import { formatCurrency, formatDate, today } from "@/lib/format";

export function ReceivablesModule() {
  const rows = dispatches.map((dispatch) => {
    const collected = collections.filter((item) => item.dispatchId === dispatch.id).reduce((sum, item) => sum + item.amount, 0);
    const pending = Math.max(dispatch.total - collected, 0);
    const status = pending === 0 ? "paid" : collected > 0 ? "partial" : new Date(dispatch.dueDate) < new Date(today()) ? "overdue" : "current";
    return { ...dispatch, collected, pending, status };
  });

  return (
    <div className="space-y-5">
      <div className="panel rounded-[30px] p-6 sm:p-8">
        <ModuleHeader
          title="Cartera"
          description="Cuentas por cobrar de tiendas con documento asociado, abonos, fecha de vencimiento y visibilidad inmediata de cartera vencida."
        />
      </div>
      <SectionCard title="Estado de cartera" subtitle="Base de cobro para administración y reparto">
        <DataTable
          rows={rows}
          emptyMessage="No hay cartera para mostrar."
          columns={[
            { key: "tienda", header: "Tienda", render: (row) => customers.find((item) => item.id === row.customerId)?.name ?? row.customerId },
            { key: "documento", header: "Despacho", render: (row) => row.id },
            { key: "fecha", header: "Fecha", render: (row) => formatDate(row.date) },
            { key: "total", header: "Valor total", render: (row) => formatCurrency(row.total) },
            { key: "abonado", header: "Abonado", render: (row) => formatCurrency(row.collected) },
            { key: "saldo", header: "Saldo pendiente", render: (row) => formatCurrency(row.pending) },
            { key: "vence", header: "Vencimiento", render: (row) => formatDate(row.dueDate) },
            {
              key: "estado",
              header: "Estado",
              render: (row) => (
                <StatusBadge
                  label={row.status === "paid" ? "Pagado" : row.status === "partial" ? "Parcial" : row.status === "overdue" ? "Vencido" : "Vigente"}
                  tone={row.status === "paid" ? "success" : row.status === "partial" ? "warning" : row.status === "overdue" ? "danger" : "brand"}
                />
              ),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
}
