"use client";

import { useMemo, useState, useTransition } from "react";

import { FormSection } from "@/components/ui/form-section";
import { StatusBadge } from "@/components/ui/status-badge";
import { barProductNames, manualReviewProductNames } from "@/lib/product-catalog.generated";
import { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { updateProductPricingAction } from "@/app/(dashboard)/configuracion/actions";

export function ProductsAdminPanel({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [filter, setFilter] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredProducts = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      [product.name, product.category, product.code ?? ""].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  }, [filter, products]);

  const updatePrice = (productId: string, field: "publicPrice" | "storePrice", value: number) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId ? { ...product, [field]: value } : product,
      ),
    );
  };

  const savePricing = (product: Product) => {
    setFeedback(null);
    startTransition(async () => {
      try {
        await updateProductPricingAction({
          productId: product.id,
          code: product.code ?? product.id,
          name: product.name,
          category: product.category,
          unit: product.unit,
          isActive: product.isActive,
          notes: product.notes,
          publicPrice: product.publicPrice,
          storePrice: product.storePrice,
        });
        setFeedback(`Precios actualizados para ${product.name}.`);
      } catch (error) {
        setFeedback(error instanceof Error ? error.message : "No se pudieron guardar los precios.");
      }
    });
  };

  return (
    <div className="panel rounded-[30px] p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-950">Catalogo inicial de productos</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-stone-500">
            Base inicial generada desde los Excel de recetas en `public/recetas`. Puedes revisar y guardar precios
            por canal sin depender de los Excel en tiempo de ejecucion.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[rgba(32,26,18,0.08)] bg-[#fcfaf5] px-4 py-3 text-sm">
            <p className="text-stone-500">Productos</p>
            <p className="mt-1 text-xl font-semibold text-stone-950">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-[rgba(169,131,56,0.18)] bg-[#fbf3de] px-4 py-3 text-sm">
            <p className="text-stone-500">Barras</p>
            <p className="mt-1 text-xl font-semibold text-stone-950">{barProductNames.length}</p>
          </div>
          <div className="rounded-2xl border border-[rgba(157,86,74,0.14)] bg-rose-50/70 px-4 py-3 text-sm">
            <p className="text-stone-500">Revision manual</p>
            <p className="mt-1 text-xl font-semibold text-stone-950">{manualReviewProductNames.length}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <FormSection title="Filtro y referencias" description="Busqueda rapida y reglas comerciales base.">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filtrar por nombre, categoria o codigo"
              className="w-full rounded-2xl px-4 py-3 text-sm lg:max-w-sm"
            />
            <div className="flex flex-wrap gap-2 text-xs">
              <StatusBadge label="Barras 3000 / 2000" tone="brand" />
              <StatusBadge label="Estandar 400 / 300" tone="neutral" />
            </div>
          </div>
        </FormSection>
      </div>
      {feedback ? <p className="mt-3 text-sm text-stone-600">{feedback}</p> : null}

      <div className="mt-5 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[rgba(32,26,18,0.08)] text-stone-500">
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Producto</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Categoria</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Unidad</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Publico</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Tienda</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Estado</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Notas</th>
              <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.14em]">Guardar</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => {
              const isBar = barProductNames.includes(product.name as (typeof barProductNames)[number]);
              const needsReview = manualReviewProductNames.includes(product.name as (typeof manualReviewProductNames)[number]);

              return (
                <tr key={product.id} className="border-b border-[rgba(32,26,18,0.06)] align-top">
                  <td className="px-3 py-4">
                    <p className="font-semibold text-stone-900">{product.name}</p>
                    <p className="text-stone-500">{product.code ?? "Sin codigo"}</p>
                  </td>
                  <td className="px-3 py-4 text-stone-700">{product.category}</td>
                  <td className="px-3 py-4 text-stone-700">{product.unit}</td>
                  <td className="px-3 py-4">
                    <input
                      type="number"
                      min={0}
                      value={product.publicPrice}
                      onChange={(event) => updatePrice(product.id, "publicPrice", Number(event.target.value))}
                      className="w-28 rounded-xl px-3 py-2"
                    />
                    <p className="mt-1 text-xs text-stone-500">{formatCurrency(product.publicPrice)}</p>
                  </td>
                  <td className="px-3 py-4">
                    <input
                      type="number"
                      min={0}
                      value={product.storePrice}
                      onChange={(event) => updatePrice(product.id, "storePrice", Number(event.target.value))}
                      className="w-28 rounded-xl px-3 py-2"
                    />
                    <p className="mt-1 text-xs text-stone-500">{formatCurrency(product.storePrice)}</p>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col gap-2">
                      <StatusBadge label={isBar ? "Barra" : "Estandar"} tone={isBar ? "brand" : "neutral"} />
                      <StatusBadge label={product.isActive ? "Activo" : "Inactivo"} tone={product.isActive ? "success" : "warning"} />
                    </div>
                  </td>
                  <td className="px-3 py-4 text-stone-600">
                    {needsReview ? product.notes ?? "Pendiente de revision manual." : product.notes ?? "Sin novedad"}
                  </td>
                  <td className="px-3 py-4">
                    <button
                      type="button"
                      onClick={() => savePricing(product)}
                      disabled={isPending}
                      className="rounded-xl border border-[rgba(32,26,18,0.12)] bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? "Guardando..." : "Guardar"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
