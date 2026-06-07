'use client';

import {
  AlertTriangle,
  ArrowDownUp,
  Boxes,
  ChartNoAxesColumn,
  CircleAlert,
  MapPinned,
  Package,
  Warehouse,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { initializeProducts } from '@/app/lib/init';
import type { Product } from '@/app/lib/products';
import { productsUtils } from '@/app/lib/products';

type StockMovement = {
  sku: string;
  name: string;
  status: Product['status'];
  stock: number;
  updatedAt: string;
  warehouse: string;
};

const headingClass = '[font-family:var(--font-poppins)] tracking-tight';

function formatCompactEuro(value: number) {
  if (value >= 1_000_000) {
    return `€${(value / 1_000_000).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `€${(value / 1_000).toFixed(1)}k`;
  }

  return `€${value.toFixed(0)}`;
}

function getProductUnitPrice(price: string) {
  const parsed = Number.parseFloat(price.replace(',', '.').replace(/[^0-9.]/g, ''));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function StatusBadge({ status }: { status: Product['status'] }) {
  const styles: Record<Product['status'], string> = {
    'En stock': 'bg-green-100 text-green-700',
    'Stock faible': 'bg-amber-100 text-amber-700',
    Rupture: 'bg-red-100 text-red-700',
    Nouveau: 'bg-blue-100 text-blue-700',
  };

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>{status}</span>;
}

export default function StocksPageClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'Tous' | Product['status']>('Tous');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('Tous');

  useEffect(() => {
    initializeProducts();
    setProducts(productsUtils.getAllProducts());
    setMounted(true);

    const refreshProducts = () => setProducts(productsUtils.getAllProducts());

    window.addEventListener('pocket-products-updated', refreshProducts);
    window.addEventListener('storage', refreshProducts);

    return () => {
      window.removeEventListener('pocket-products-updated', refreshProducts);
      window.removeEventListener('storage', refreshProducts);
    };
  }, []);

  const warehouseOptions = useMemo(() => {
    const warehouses = new Set(
      products.map((product) => product.warehouse?.trim() || 'Entrepôt non défini'),
    );

    return ['Tous', ...Array.from(warehouses).sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const normalizedWarehouse = product.warehouse?.trim() || 'Entrepôt non défini';
      const statusMatch = statusFilter === 'Tous' || product.status === statusFilter;
      const warehouseMatch = warehouseFilter === 'Tous' || normalizedWarehouse === warehouseFilter;

      return statusMatch && warehouseMatch;
    });
  }, [products, statusFilter, warehouseFilter]);

  const metrics = useMemo(() => {
    const totalProducts = filteredProducts.length;
    const outOfStock = filteredProducts.filter((product) => product.stock === 0).length;
    const lowStock = filteredProducts.filter((product) => {
      const threshold = product.alertThreshold ?? 20;
      return product.stock > 0 && product.stock < threshold;
    }).length;

    const estimatedValue = filteredProducts.reduce(
      (sum, product) => sum + product.stock * getProductUnitPrice(product.price),
      0,
    );

    return [
      {
        label: 'Articles en catalogue',
        value: String(totalProducts),
        icon: Package,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-blue-100 text-blue-700',
      },
      {
        label: 'Ruptures',
        value: String(outOfStock),
        icon: CircleAlert,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-red-100 text-red-700',
      },
      {
        label: 'Stocks faibles',
        value: String(lowStock),
        icon: AlertTriangle,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-amber-100 text-amber-700',
      },
      {
        label: 'Valeur estimée',
        value: formatCompactEuro(estimatedValue),
        icon: ChartNoAxesColumn,
        tone: 'bg-black text-white border-black',
        iconTone: 'bg-white/10 text-white',
      },
    ];
  }, [filteredProducts]);

  const criticalProducts = useMemo(() => {
    return filteredProducts
      .filter((product) => product.status === 'Rupture' || product.status === 'Stock faible')
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 8);
  }, [filteredProducts]);

  const zoneUsage = useMemo(() => {
    const byWarehouse = new Map<string, number>();

    filteredProducts.forEach((product) => {
      const key = product.warehouse?.trim() || 'Entrepôt non défini';
      byWarehouse.set(key, (byWarehouse.get(key) ?? 0) + Math.max(product.stock, 0));
    });

    const entries = [...byWarehouse.entries()]
      .map(([warehouse, stock]) => ({ warehouse, stock }))
      .sort((a, b) => b.stock - a.stock);

    const maxStock = entries[0]?.stock ?? 1;

    return entries.map((entry) => ({
      ...entry,
      percent: Math.max(6, Math.round((entry.stock / maxStock) * 100)),
    }));
  }, [filteredProducts]);

  const recentMovements = useMemo<StockMovement[]>(() => {
    return [...filteredProducts]
      .sort((a, b) => {
        const aTime = Date.parse(a.createdAt ?? '');
        const bTime = Date.parse(b.createdAt ?? '');
        return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
      })
      .slice(0, 6)
      .map((product) => ({
        sku: product.sku,
        name: product.name,
        status: product.status,
        stock: product.stock,
        updatedAt: product.updatedAt,
        warehouse: product.warehouse || 'Entrepôt non défini',
      }));
  }, [filteredProducts]);

  return (
    <main className={`min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8 space-y-6 transition-all duration-700 ease-out ${mounted ? 'opacity-100' : 'opacity-0'}`}>
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="relative bg-[linear-gradient(135deg,#0B2460_0%,#123c8a_55%,#1d4ed8_100%)] px-6 py-7 sm:px-8 sm:py-8 text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(96,165,250,0.24),transparent_28%)]" />
            <div className="relative flex flex-col gap-5">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                <Warehouse className="h-3.5 w-3.5" /> Pilotage des stocks
              </div>

              <div className="max-w-2xl">
                <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${headingClass}`}>Stocks</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                  Suivi clair des niveaux, des ruptures et des zones de stockage avec une mise en page plus professionnelle.
                </p>
              </div>

              <button
                onClick={() => setProducts(productsUtils.getAllProducts())}
                className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#0B2460] shadow-lg shadow-black/10 transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <ArrowDownUp className="h-4 w-4" /> Actualiser les données
              </button>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-7 sm:px-8 lg:border-t-0 lg:border-l">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Filtres & statut</p>
            <div className="mt-4 space-y-3">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as 'Tous' | Product['status'])}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700"
              >
                <option value="Tous">Tous les statuts</option>
                <option value="En stock">En stock</option>
                <option value="Stock faible">Stock faible</option>
                <option value="Rupture">Rupture</option>
                <option value="Nouveau">Nouveau</option>
              </select>

              <select
                value={warehouseFilter}
                onChange={(event) => setWarehouseFilter(event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-700"
              >
                {warehouseOptions.map((warehouse) => (
                  <option key={warehouse} value={warehouse}>
                    {warehouse === 'Tous' ? 'Tous les entrepôts' : warehouse}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  setStatusFilter('Tous');
                  setWarehouseFilter('Tous');
                  setProducts(productsUtils.getAllProducts());
                }}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Réinitialiser les filtres
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div key={metric.label} className={`rounded-3xl border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${metric.tone}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`text-sm ${metric.label === 'Valeur estimée' ? 'text-white/80' : 'text-slate-500'}`}>{metric.label}</p>
                  <p className={`mt-2 text-3xl font-semibold ${headingClass} ${metric.label === 'Valeur estimée' ? 'text-white' : 'text-slate-900'}`}>
                    {metric.value}
                  </p>
                </div>
                <div className={`h-11 w-11 rounded-2xl flex items-center justify-center ${metric.iconTone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-6 min-w-0">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Priorité</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Articles à surveiller</h2>
              <p className="mt-2 text-sm text-slate-600">Ruptures et stocks faibles en priorité.</p>
            </div>
          </div>

          {criticalProducts.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              Aucun produit critique pour le moment. Tous les stocks sont au-dessus des seuils.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-0">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-semibold">Produit</th>
                    <th className="px-4 py-3 font-semibold">SKU</th>
                    <th className="px-4 py-3 font-semibold">Stock</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 font-semibold">Entrepôt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {criticalProducts.map((product) => (
                    <tr key={product.sku} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">{product.name}</td>
                      <td className="px-4 py-4 text-sm text-slate-600">{product.sku}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-slate-900">{product.stock}</td>
                      <td className="px-4 py-4">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">{product.warehouse || 'Non défini'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Capacité</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Occupation par entrepôt</h2>
          <p className="mt-2 text-sm text-slate-600">Répartition des volumes de stock actuels.</p>

          {zoneUsage.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Aucune donnée de stock disponible.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {zoneUsage.map((zone) => (
                <div key={zone.warehouse}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <p className="inline-flex items-center gap-2 font-medium text-slate-900">
                      <MapPinned className="h-4 w-4 text-slate-500" />
                      {zone.warehouse}
                    </p>
                    <p className="text-slate-600">{zone.stock} unités</p>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#0B2460]" style={{ width: `${zone.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 mb-5">
          <Boxes className="h-5 w-5 text-slate-700" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Historique</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Mises à jour récentes</h2>
          </div>
        </div>

        {recentMovements.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Aucune mise à jour récente.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-0">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-semibold">Produit</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Statut</th>
                  <th className="px-4 py-3 font-semibold">Entrepôt</th>
                  <th className="px-4 py-3 font-semibold">Dernière MAJ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recentMovements.map((movement) => (
                  <tr key={movement.sku} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-4">
                      <p className="text-sm font-semibold text-slate-900">{movement.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{movement.sku}</p>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">{movement.stock}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={movement.status} />
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{movement.warehouse}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{movement.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
