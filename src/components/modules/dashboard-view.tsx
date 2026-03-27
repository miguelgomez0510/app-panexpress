import Link from "next/link";

import { ChartCard } from "@/components/ui/chart-card";
import { DonutChart, HorizontalBarChart, LineChart, VerticalBarChart } from "@/components/ui/charts";
import { MetricCard } from "@/components/ui/metric-card";
import { ModuleHeader } from "@/components/ui/module-header";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { TrendBadge } from "@/components/ui/trend-badge";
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
import { formatCurrency, formatDate, formatNumber, today } from "@/lib/format";

type SignalTone = "success" | "warning" | "danger";

function resolveTone(delta: number, invert = false): SignalTone {
  const effective = invert ? -delta : delta;
  if (effective >= 0.08) return "success";
  if (effective <= -0.08) return "danger";
  return "warning";
}

function resolveTrend(delta: number) {
  if (delta > 0.02) return "up" as const;
  if (delta < -0.02) return "down" as const;
  return "flat" as const;
}

export function DashboardView() {
  const currentDay = today();
  const previousDay = "2026-03-13";
  const currentWeekDays = ["2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13", "2026-03-14"];
  const previousWeekDays = ["2026-03-03", "2026-03-04", "2026-03-05", "2026-03-06", "2026-03-07", "2026-03-08"];
  const salesToday = sales.filter((item) => item.date === currentDay).reduce((sum, item) => sum + item.total, 0);
  const dispatchToday = dispatches.filter((item) => item.date === currentDay).reduce((sum, item) => sum + item.total, 0);
  const salesMonth = sales.reduce((sum, item) => sum + item.total, 0) + dispatches.reduce((sum, item) => sum + item.total, 0);
  const cashToday = cashClosings[0]?.realCash ?? 0;
  const cashYesterday = cashClosings[0] ? cashClosings[0].openingCash + cashClosings[0].cashSales : 0;

  const receivablesPending = dispatches.reduce((sum, dispatch) => {
    const paid = collections.filter((collection) => collection.dispatchId === dispatch.id).reduce((acc, collection) => acc + collection.amount, 0);
    return sum + Math.max(dispatch.total - paid, 0);
  }, 0);

  const previousSalesDay = sales.filter((item) => item.date === previousDay).reduce((sum, item) => sum + item.total, 0)
    + dispatches.filter((item) => item.date === previousDay).reduce((sum, item) => sum + item.total, 0);
  const currentSalesWeek = [...sales, ...dispatches].filter((item) => currentWeekDays.includes(item.date)).reduce((sum, item) => sum + item.total, 0);
  const previousSalesWeek = [...sales, ...dispatches].filter((item) => previousWeekDays.includes(item.date)).reduce((sum, item) => sum + item.total, 0);

  const previousReceivables = 11000;
  const salesDeltaDay = previousSalesDay ? (salesToday + dispatchToday - previousSalesDay) / previousSalesDay : 0;
  const salesDeltaWeek = previousSalesWeek ? (currentSalesWeek - previousSalesWeek) / previousSalesWeek : 0;
  const cashDeltaDay = cashYesterday ? (cashToday - cashYesterday) / cashYesterday : 0;
  const receivablesDelta = previousReceivables ? (receivablesPending - previousReceivables) / previousReceivables : 0;

  const criticalInventory = ingredients
    .filter((item) => item.currentStock <= item.minStock)
    .map((item) => ({
      label: item.name,
      value: Number((item.currentStock / item.minStock) * 100),
      secondaryValue: `${formatNumber(item.currentStock)} / ${formatNumber(item.minStock)} minimo`,
      color: "linear-gradient(90deg, #9d564a 0%, #d3a07a 100%)",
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

  const channelDistribution = [
    { label: "Mostrador", value: sales.reduce((sum, item) => sum + item.total, 0), color: "#1d1916" },
    { label: "Tiendas", value: dispatches.reduce((sum, item) => sum + item.total, 0), color: "#d5bb81" },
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
      const overdue = dispatch.paymentTerm === "credit" && dispatch.dueDate < currentDay;
      return {
        id: dispatch.id,
        customer: customers.find((customer) => customer.id === dispatch.customerId)?.name ?? dispatch.customerId,
        pending: Math.max(dispatch.total - paid, 0),
        overdue,
      };
    })
    .filter((item) => item.pending > 0)
    .sort((a, b) => b.pending - a.pending)
    .slice(0, 5);

  const overdueReceivables = receivablesRows.filter((item) => item.overdue);
  const wasteRate = productions.reduce((sum, item) => sum + item.waste, 0) / Math.max(productions.reduce((sum, item) => sum + item.quantity, 0), 1);
  const wasteToday = productions.filter((item) => item.date === currentDay).reduce((sum, item) => sum + item.waste, 0);
  const activeStatus = criticalInventory.length > 1 || overdueReceivables.length > 0 ? "warning" : "success";

  const alerts = [
    {
      title: "Inventario bajo",
      value: `${criticalInventory.length} items`,
      detail: criticalInventory[0]?.label ?? "Sin alertas criticas",
      tone: criticalInventory.length > 0 ? "warning" : "success",
    },
    {
      title: "Cartera vencida",
      value: formatCurrency(overdueReceivables.reduce((sum, item) => sum + item.pending, 0)),
      detail: overdueReceivables.length > 0 ? `${overdueReceivables.length} documentos` : "Sin vencimientos",
      tone: overdueReceivables.length > 0 ? "danger" : "success",
    },
    {
      title: "Merma alta",
      value: `${(wasteRate * 100).toFixed(1)}%`,
      detail: `${formatNumber(wasteToday)} und hoy`,
      tone: wasteRate > 0.05 ? "warning" : "success",
    },
  ] as const;

  const quickActions = [
    { href: "/produccion", label: "Registrar produccion", helper: "Lotes y merma" },
    { href: "/despachos", label: "Crear despacho", helper: "Salida a tiendas" },
    { href: "/recaudos", label: "Registrar recaudo", helper: "Abonos y pagos" },
    { href: "/gastos", label: "Registrar gasto", helper: "Egreso operativo" },
  ];

  return (
    <div className="space-y-6">
      <div className="panel overflow-hidden rounded-[34px] p-6 sm:p-8">
        <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <ModuleHeader
              title="Dashboard ejecutivo"
              description="Lectura gerencial de ventas, caja, cartera e inventario para tomar decisiones rápidas y con contexto."
            />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={activeStatus === "success" ? "Operacion estable" : "Operacion en seguimiento"} tone={activeStatus} />
              <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-600">
                Ultima actualizacion {formatDate(currentDay)} 08:30
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {alerts.map((alert) => (
              <div key={alert.title} className="rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-[#fcf8f0] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">{alert.title}</p>
                  <StatusBadge label={alert.tone === "danger" ? "Rojo" : alert.tone === "warning" ? "Amarillo" : "Verde"} tone={alert.tone} />
                </div>
                <p className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-stone-950">{alert.value}</p>
                <p className="mt-1 text-sm text-stone-500">{alert.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Ventas del dia"
          value={formatCurrency(salesToday + dispatchToday)}
          helper="Hoy"
          tone={resolveTone(salesDeltaDay)}
          emphasis="critical"
          footer={
            <div className="flex flex-wrap gap-2">
              <TrendBadge label="Vs ayer" value={`${Math.round(salesDeltaDay * 100)}%`} tone={resolveTrend(salesDeltaDay)} />
              <TrendBadge label="Vs semana" value={`${Math.round(salesDeltaWeek * 100)}%`} tone={resolveTrend(salesDeltaWeek)} />
            </div>
          }
        />
        <MetricCard
          label="Ventas del mes"
          value={formatCurrency(salesMonth)}
          helper="Acumulado"
          tone="success"
          footer={<TrendBadge label="Ritmo semanal" value={`${Math.round(salesDeltaWeek * 100)}%`} tone={resolveTrend(salesDeltaWeek)} />}
        />
        <MetricCard
          label="Caja del dia"
          value={formatCurrency(cashToday)}
          helper="Disponible"
          tone={resolveTone(cashDeltaDay)}
          footer={<TrendBadge label="Vs ayer" value={`${Math.round(cashDeltaDay * 100)}%`} tone={resolveTrend(cashDeltaDay)} />}
        />
        <MetricCard
          label="Cartera pendiente"
          value={formatCurrency(receivablesPending)}
          helper="Por cobrar"
          tone={resolveTone(receivablesDelta, true)}
          emphasis="critical"
          footer={<TrendBadge label="Vs corte previo" value={`${Math.round(receivablesDelta * 100)}%`} tone={resolveTrend(-receivablesDelta)} />}
        />
      </div>

      <SectionCard title="Acciones rapidas" subtitle="Atajos a las tareas más frecuentes del día">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href} className="rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-white/80 px-4 py-4 transition hover:border-brand hover:bg-[#fbf3de]">
              <p className="text-sm font-semibold text-stone-950">{action.label}</p>
              <p className="mt-1 text-sm text-stone-500">{action.helper}</p>
            </Link>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.95fr]">
        <ChartCard title="Ventas por dia" subtitle="Tendencia consolidada del periodo">
          <LineChart data={salesByDay} />
        </ChartCard>
        <ChartCard title="Distribucion canal" subtitle="Participacion de mostrador vs tiendas">
          <DonutChart data={channelDistribution} />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <ChartCard title="Ventas por producto" subtitle="Ingresos por linea de producto">
          <VerticalBarChart
            data={salesByProduct.map((item, index) => ({
              ...item,
              color: index % 2 === 0 ? "linear-gradient(180deg, #dcc48c 0%, #8c6d2b 100%)" : "linear-gradient(180deg, #2b2520 0%, #6f6559 100%)",
            }))}
          />
        </ChartCard>
        <ChartCard title="Top tiendas" subtitle="Facturacion por cliente">
          <HorizontalBarChart
            data={topStores.map((item) => ({
              ...item,
              color: "linear-gradient(90deg, #1d1916 0%, #8c6d2b 100%)",
            }))}
          />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard title="Alertas operativas" subtitle="Incidencias que requieren seguimiento">
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.title} className="flex items-center justify-between gap-4 rounded-[22px] border border-[rgba(32,26,18,0.08)] bg-white/80 px-4 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-stone-950">{alert.title}</p>
                    <StatusBadge label={alert.tone === "danger" ? "Rojo" : alert.tone === "warning" ? "Amarillo" : "Verde"} tone={alert.tone} />
                  </div>
                  <p className="mt-1 text-sm text-stone-500">{alert.detail}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-stone-950">{alert.value}</p>
                  <p className="text-xs uppercase tracking-[0.14em] text-stone-400">Actualizado 08:30</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Detalle de cartera" subtitle="Documentos con saldo abierto">
          <div className="space-y-3">
            {receivablesRows.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-white/75 px-4 py-4">
                <div>
                  <p className="font-semibold text-stone-900">{row.customer}</p>
                  <p className="text-sm text-stone-500">{row.id}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-stone-900">{formatCurrency(row.pending)}</p>
                  <div className="mt-1 flex items-center justify-end gap-2">
                    <StatusBadge label={row.overdue ? "Vencida" : "Pendiente"} tone={row.overdue ? "danger" : "warning"} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
