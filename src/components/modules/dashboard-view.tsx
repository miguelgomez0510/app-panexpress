import { ChartCard } from "@/components/ui/chart-card";
import { DonutChart, HorizontalBarChart, LineChart, VerticalBarChart } from "@/components/ui/charts";
import { MetricCard } from "@/components/ui/metric-card";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import { StatIndicator } from "@/components/ui/stat-indicator";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  cashClosings,
  collections,
  customers,
  dispatches,
  ingredients,
  products,
  productions,
  sales,
} from "@/lib/mock-data";
import { formatCurrency, formatNumber, today } from "@/lib/format";

export function DashboardView() {
  const salesToday = sales.filter((item) => item.date === today()).reduce((sum, item) => sum + item.total, 0);
  const salesMonth = sales.reduce((sum, item) => sum + item.total, 0);
  const storeSalesMonth = dispatches.reduce((sum, item) => sum + item.total, 0);
  const productionToday = productions.filter((item) => item.date === today()).reduce((sum, item) => sum + item.quantity, 0);
  const cashToday = cashClosings[0]?.realCash ?? 0;

  const receivablesPending = dispatches.reduce((sum, dispatch) => {
    const paid = collections.filter((collection) => collection.dispatchId === dispatch.id).reduce((acc, collection) => acc + collection.amount, 0);
    return sum + Math.max(dispatch.total - paid, 0);
  }, 0);

  const criticalInventory = ingredients
    .filter((item) => item.currentStock <= item.minStock)
    .map((item) => ({
      label: item.name,
      value: Number((item.currentStock / item.minStock) * 100),
      secondaryValue: `${formatNumber(item.currentStock)} / ${formatNumber(item.minStock)} minimo`,
      color: "linear-gradient(90deg, #b84f4d 0%, #df8f6b 100%)",
    }));

  const salesByProduct = products
    .map((product) => {
      const saleAmount = sales.flatMap((sale) => sale.items).filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.total, 0);
      const dispatchAmount = dispatches.flatMap((dispatch) => dispatch.items).filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.total, 0);
      return {
        label: product.name,
        value: saleAmount + dispatchAmount,
      };
    })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const vpVsVt = [
    { label: "VP", value: salesMonth, color: "#1f6b59" },
    { label: "VT", value: storeSalesMonth, color: "#dfc895" },
  ];

  const salesByDay = Array.from({ length: 6 }, (_, index) => {
    const date = `2026-03-${String(index + 9).padStart(2, "0")}`;
    const value = sales.filter((sale) => sale.date === date).reduce((sum, sale) => sum + sale.total, 0)
      + dispatches.filter((dispatch) => dispatch.date === date).reduce((sum, dispatch) => sum + dispatch.total, 0);
    return {
      label: date.slice(-2),
      value,
    };
  });

  const topStores = customers
    .map((customer) => ({
      label: customer.name,
      value: dispatches.filter((dispatch) => dispatch.customerId === customer.id).reduce((sum, dispatch) => sum + dispatch.total, 0),
      secondaryValue: `${dispatches.filter((dispatch) => dispatch.customerId === customer.id).length} despachos`,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const receivablesRows = dispatches
    .map((dispatch) => {
      const paid = collections.filter((item) => item.dispatchId === dispatch.id).reduce((sum, item) => sum + item.amount, 0);
      return {
        id: dispatch.id,
        customer: customers.find((customer) => customer.id === dispatch.customerId)?.name ?? dispatch.customerId,
        pending: Math.max(dispatch.total - paid, 0),
      };
    })
    .filter((item) => item.pending > 0)
    .sort((a, b) => b.pending - a.pending)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="panel overflow-hidden rounded-[34px] p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <ModuleHeader
            title="Dashboard ejecutivo"
            description="Panel analitico para leer ventas, produccion, caja, cartera e inventario en pocos segundos."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <StatIndicator label="Canal dominante" value={storeSalesMonth > salesMonth ? "VT" : "VP"} helper="Mes actual" tone="brand" />
            <StatIndicator label="Cartera pendiente" value={formatCurrency(receivablesPending)} helper="Cobro activo" tone="warning" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Ventas del dia" value={formatCurrency(salesToday)} helper="Mostrador" tone="brand" />
        <MetricCard label="Ventas del mes" value={formatCurrency(salesMonth + storeSalesMonth)} helper="VP + VT" tone="success" />
        <MetricCard label="Produccion del dia" value={`${formatNumber(productionToday)} und`} helper="Turnos activos" tone="warning" />
        <MetricCard label="Caja del dia" value={formatCurrency(cashToday)} helper="Cierre actual" tone="neutral" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.95fr]">
        <ChartCard title="Ventas por dia del mes" subtitle="Linea consolidada de mostrador y tiendas">
          <LineChart data={salesByDay} />
        </ChartCard>
        <ChartCard title="Distribucion VP vs VT" subtitle="Participacion de canal en ingresos">
          <DonutChart data={vpVsVt} />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <ChartCard title="Ventas por producto" subtitle="Barras de ingresos por producto">
          <VerticalBarChart
            data={salesByProduct.map((item, index) => ({
              ...item,
              color: index % 2 === 0 ? "linear-gradient(180deg, #1f6b59 0%, #4aa184 100%)" : "linear-gradient(180deg, #c9aa66 0%, #8b5c42 100%)",
            }))}
          />
        </ChartCard>
        <ChartCard title="Top tiendas" subtitle="Barras horizontales por facturacion">
          <HorizontalBarChart
            data={topStores.map((item) => ({
              ...item,
              color: "linear-gradient(90deg, #1f6b59 0%, #7db59f 100%)",
            }))}
          />
        </ChartCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Inventarios criticos" subtitle="Indicador visual de insumos por debajo del minimo">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatIndicator label="Items criticos" value={String(criticalInventory.length)} helper="Reposicion" tone={criticalInventory.length > 0 ? "danger" : "success"} />
              <StatIndicator label="Cobertura general" value={criticalInventory.length > 0 ? "Baja" : "Estable"} helper="Stock" tone={criticalInventory.length > 0 ? "warning" : "success"} />
            </div>
            {criticalInventory.length > 0 ? (
              <HorizontalBarChart data={criticalInventory} />
            ) : (
              <div className="rounded-[24px] bg-emerald-50 px-4 py-5 text-sm text-emerald-800">No hay inventarios criticos en este corte.</div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Cartera pendiente" subtitle="Seguimiento de documentos con saldo abierto">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatIndicator label="Saldo total" value={formatCurrency(receivablesPending)} helper="Por cobrar" tone="danger" />
              <StatIndicator label="Documentos abiertos" value={String(receivablesRows.length)} helper="Seguimiento" tone="brand" />
            </div>
            {receivablesRows.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 rounded-[24px] bg-stone-50 px-4 py-4">
                <div>
                  <p className="font-semibold text-stone-900">{row.customer}</p>
                  <p className="text-sm text-stone-500">{row.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-stone-900">{formatCurrency(row.pending)}</p>
                  <StatusBadge label="Pendiente" tone="danger" />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
