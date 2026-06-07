'use client';

import {
  ArrowDownUp,
  Box,
  Boxes,
  CircleCheckBig,
  Layers3,
  PackageSearch,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Tags,
  Truck,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';
import type { Product } from '@/app/lib/products';
import { productsUtils } from '@/app/lib/products';

import { initializeProducts } from '@/app/lib/init';


const quickActions = [
  {
    label: 'Importer un CSV',
    description: 'Ajouter un lot de produits en masse',
    icon: PackageSearch,
  },
  {
    label: 'Créer une catégorie',
    description: 'Organiser le catalogue par familles',
    icon: Layers3,
  },
  {
    label: 'Réapprovisionnement',
    description: 'Créer une alerte ou une commande',
    icon: Truck,
  },
];

type ProductStatus = Product['status'];

function StatusBadge({ status }: { status: Product['status'] }) {
  const variants: Record<ProductStatus, string> = {
    'En stock': 'bg-green-100 text-green-700',
    'Stock faible': 'bg-amber-100 text-amber-700',
    Rupture: 'bg-red-100 text-red-700',
    Nouveau: 'bg-blue-100 text-blue-700',
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${variants[status]}`}>
      {status}
    </span>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const lowStockCount = products.filter((product) => {
      const threshold = product.alertThreshold ?? 20;
      return product.stock > 0 && product.stock < threshold;
    }).length;

    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentProductsCount = products.filter((product) => {
      if (!product.createdAt) return false;
      const created = Date.parse(product.createdAt);
      return Number.isFinite(created) && created >= oneWeekAgo;
    }).length;

    const categoriesCount = new Set(products.map((product) => product.category).filter(Boolean)).size;

    return [
      {
        label: 'Produits actifs',
        value: String(totalProducts),
        icon: Box,
        trend: `${totalProducts} dans le catalogue`,
      },
      {
        label: 'Stock faible',
        value: String(lowStockCount),
        icon: ShieldAlert,
        trend: 'À surveiller',
      },
      {
        label: 'Nouveaux produits',
        value: String(recentProductsCount),
        icon: Sparkles,
        trend: '7 derniers jours',
      },
      {
        label: 'Catégories',
        value: String(categoriesCount),
        icon: Tags,
        trend: 'Organisation catalogue',
      },
    ];
  }, [products]);

  const loadProducts = () => {
    initializeProducts();
    setProducts(productsUtils.getAllProducts());
  };

  useEffect(() => {
    loadProducts();
    setMounted(true);

    const handleProductsUpdate = () => loadProducts();
    window.addEventListener('pocket-products-updated', handleProductsUpdate);
    window.addEventListener('storage', handleProductsUpdate);

    return () => {
      window.removeEventListener('pocket-products-updated', handleProductsUpdate);
      window.removeEventListener('storage', handleProductsUpdate);
    };
  }, []);

  return (
    <DashboardPageReveal className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      <main className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="relative bg-[linear-gradient(135deg,#0B2460_0%,#123c8a_55%,#1d4ed8_100%)] px-6 py-7 sm:px-8 sm:py-8 text-white">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(96,165,250,0.24),transparent_28%)]" />
              <div className="relative flex flex-col gap-5">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <CircleCheckBig className="h-3.5 w-3.5" /> Catalogue des produits
                </div>

                <div className="max-w-2xl">
                  <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl [font-family:var(--font-poppins)]">Produits</h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                    Gérez votre catalogue avec une vue plus claire, des indicateurs lisibles et des actions rapides pour piloter les stocks.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#0B2460] shadow-lg shadow-black/10 transition-transform hover:-translate-y-0.5 cursor-pointer">
                    <ArrowDownUp className="h-4 w-4" /> Trier
                  </button>
                  <Link href="/dashboard/produits/nouveau" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/15 cursor-pointer">
                    <Plus className="h-4 w-4" /> Nouveau produit
                  </Link>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-7 sm:px-8 lg:border-t-0 lg:border-l">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Aperçu rapide</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {stats.slice(0, 4).map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
                          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 [font-family:var(--font-poppins)]">{stat.value}</p>
                          <p className="mt-2 text-xs text-slate-500">{stat.trend}</p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100 text-blue-900">
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_0.7fr] min-w-0">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Gestion</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Catalogue produits</h2>
                <p className="mt-2 text-sm text-slate-600">Vue d’ensemble des produits en stock, des prix et des alertes.</p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row w-full lg:w-auto">
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un produit..."
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                  />
                </div>
                <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer">
                  <Sparkles className="h-4 w-4" /> Filtres avancés
                </button>
              </div>
            </div>

            <div className="lg:hidden space-y-3">
              {products.map((product) => (
                <div key={product.sku} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{product.sku}</p>
                      <h3 className="mt-1 font-semibold text-slate-900">{product.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{product.category}</p>
                    </div>
                    <StatusBadge status={product.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-white p-3 border border-slate-200">
                      <p className="text-xs text-slate-500">Stock</p>
                      <p className="mt-1 font-semibold text-slate-900">{product.stock}</p>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200">
                      <p className="text-xs text-slate-500">Prix</p>
                      <p className="mt-1 font-semibold text-slate-900">{product.price}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">Mise à jour : {product.updatedAt}</p>
                </div>
              ))}
            </div>

            <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full min-w-0">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3 font-semibold">SKU</th>
                    <th className="px-4 py-3 font-semibold">Produit</th>
                    <th className="px-4 py-3 font-semibold">Catégorie</th>
                    <th className="px-4 py-3 font-semibold">Stock</th>
                    <th className="px-4 py-3 font-semibold">Prix</th>
                    <th className="px-4 py-3 font-semibold">Statut</th>
                    <th className="px-4 py-3 font-semibold">Mise à jour</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {products.map((product) => (
                    <tr key={product.sku} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 text-sm font-medium text-slate-600">{product.sku}</td>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-slate-900">{product.name}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">{product.category}</td>
                      <td className="px-4 py-4 text-sm text-slate-700">{product.stock}</td>
                      <td className="px-4 py-4 text-sm font-medium text-slate-900">{product.price}</td>
                      <td className="px-4 py-4">
                        <StatusBadge status={product.status} />
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">{product.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                {products.length === 0
                  ? 'Affichage de 0 sur 0 produit'
                  : `Affichage de 1 à ${products.length} sur ${products.length} produits`}
              </p>
              <div className="flex items-center gap-2">
                <button className="h-8 w-8 rounded-lg border border-slate-300 text-sm hover:bg-slate-100 cursor-pointer flex items-center justify-center">
                  <Search className="h-3.5 w-3.5" />
                </button>
                <button className="h-8 px-3 rounded-lg bg-[#0B2460] text-white text-sm cursor-pointer">1</button>
                <button className="h-8 px-3 rounded-lg border border-slate-300 text-sm hover:bg-slate-100 cursor-pointer">2</button>
                <button className="h-8 px-3 rounded-lg border border-slate-300 text-sm hover:bg-slate-100 cursor-pointer">3</button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Actions</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Raccourcis</h2>
                </div>
                <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">3 actions</div>
              </div>

              <div className="mt-4 space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <button
                      key={action.label}
                      className="group w-full text-left rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-900 transition-transform group-hover:scale-105">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{action.label}</p>
                          <p className="mt-1 text-sm leading-6 text-slate-600">{action.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <h2 className="text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Répartition stock</h2>
              <p className="mt-2 text-sm text-slate-600">Répartition par famille pour identifier les déséquilibres rapidement.</p>

              <div className="mt-5 space-y-4">
                {[
                  { label: 'Énergie', percent: 72 },
                  { label: 'Électrique', percent: 28 },
                  { label: 'Logistique', percent: 54 },
                  { label: 'IoT', percent: 41 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="font-semibold text-slate-900">{item.percent}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#0B2460]" style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
    </DashboardPageReveal>
  );
}
