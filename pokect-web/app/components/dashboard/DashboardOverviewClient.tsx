'use client';

import {
  ArrowRight,
  Bell,
  Box,
  Building2,
  Download,
  LineChart,
  PackagePlus,
  ShieldAlert,
  ShoppingCart,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { useEffect, useMemo, useState } from 'react';
import OverviewChart from '@/app/components/dashboard/OverviewChart';
import { initializeProducts } from '@/app/lib/init';
import type { Product } from '@/app/lib/products';
import { productsUtils } from '@/app/lib/products';

type SummaryCard = {
  label: string;
  value: string;
  change: string;
  icon: ComponentType<{ className?: string }>;
  tone: string;
  iconTone: string;
};

type TransactionItem = {
  title: string;
  time: string;
  category: string;
  delta: string;
  tone: string;
  icon: ComponentType<{ className?: string }>;
  deltaTone: string;
};

type AlertItem = {
  product: string;
  category: string;
  quantity: string;
  threshold: string;
  status: string;
  action: string;
  statusTone: string;
};

const headingClass = '[font-family:var(--font-poppins)] tracking-tight';

const transactions: TransactionItem[] = [
  {
    title: 'Entrée Lot #892',
    time: 'Il y a 12 min',
    category: 'Électronique',
    delta: '+120 u',
    tone: 'bg-green-50 text-green-700',
    icon: PackagePlus,
    deltaTone: 'text-blue-700',
  },
  {
    title: 'Sortie Commande #442',
    time: 'Il y a 45 min',
    category: 'Mobilier',
    delta: '-14 u',
    tone: 'bg-blue-50 text-blue-700',
    icon: ShoppingCart,
    deltaTone: 'text-red-600',
  },
  {
    title: 'Réapprovisionnement',
    time: 'Il y a 2 h',
    category: 'Consommables',
    delta: '+500 u',
    tone: 'bg-green-50 text-green-700',
    icon: PackagePlus,
    deltaTone: 'text-blue-700',
  },
  {
    title: 'Transfert Entrepôt B',
    time: 'Il y a 3 h',
    category: 'Divers',
    delta: '80 u',
    tone: 'bg-amber-50 text-amber-700',
    icon: Building2,
    deltaTone: 'text-amber-700',
  },
];

const alerts: AlertItem[] = [
  {
    product: 'Batterie Lithium-Ion 12V',
    category: 'Énergie',
    quantity: '12 units',
    threshold: '50 units',
    status: 'Rupture Imminente',
    action: 'Commander',
    statusTone: 'bg-red-100 text-red-700',
  },
  {
    product: 'Câble Ethernet Cat6 10m',
    category: 'Réseau',
    quantity: '45 units',
    threshold: '40 units',
    status: 'Stock Bas',
    action: 'Commander',
    statusTone: 'bg-amber-100 text-amber-700',
  },
  {
    product: 'Écran Dell UltraSharp 27"',
    category: 'Matériel',
    quantity: '5 units',
    threshold: '20 units',
    status: 'Rupture Imminente',
    action: 'Commander',
    statusTone: 'bg-red-100 text-red-700',
  },
];

function SummaryCardView({ card }: { card: SummaryCard }) {
  const Icon = card.icon;

  return (
    <div className={`rounded-xl border p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${card.tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[11px] uppercase tracking-[0.18em] text-gray-500 ${headingClass}`}>{card.label}</p>
          <p className={`mt-3 text-2xl font-semibold text-gray-900 ${headingClass}`}>{card.value}</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <p className="max-w-27.5 text-right text-xs font-medium text-gray-500">{card.change}</p>
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconTone}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function RecentTransactions() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="border-b border-gray-200 p-4">
        <h2 className={`text-sm font-semibold text-gray-900 ${headingClass}`}>Transactions Récentes</h2>
      </div>

      <div className="divide-y divide-gray-200">
        {transactions.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="flex items-start gap-3 p-4">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.tone}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold text-gray-900 ${headingClass}`}>{item.title}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {item.time} • {item.category}
                </p>
              </div>
              <p className={`text-sm font-semibold ${item.deltaTone}`}>{item.delta}</p>
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-200 p-4">
        <button className="cursor-pointer text-sm font-semibold text-blue-700 hover:text-blue-900">
          Voir tout l’historique
        </button>
      </div>
    </div>
  );
}

function PriorityAlertTable() {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        <h2 className={`text-sm font-semibold text-gray-900 ${headingClass}`}>Alerte de Stock Prioritaire</h2>
        <button className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900">
          Gérer tout l’inventaire <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Quantité</th>
              <th className="px-4 py-3">Seuil Min.</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {alerts.map((item) => (
              <tr key={item.product} className="text-sm text-gray-700">
                <td className="px-4 py-4">
                  <p className={`max-w-55 text-sm font-medium text-gray-900 ${headingClass}`}>{item.product}</p>
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{item.category}</td>
                <td className={`px-4 py-4 text-sm font-semibold ${item.status.includes('Rupture') ? 'text-red-600' : 'text-amber-600'}`}>
                  {item.quantity}
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{item.threshold}</td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${item.statusTone}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <button className="cursor-pointer text-sm font-semibold text-blue-700 hover:text-blue-900">
                    {item.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TopRightHero() {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.7fr]">
      <OverviewChart />
      <RecentTransactions />
    </div>
  );
}

function formatCompactEuro(value: number) {
  if (value >= 1_000_000) {
    return `€${(value / 1_000_000).toFixed(1)}M`;
  }

  if (value >= 1_000) {
    return `€${(value / 1_000).toFixed(1)}k`;
  }

  return `€${value.toFixed(2)}`;
}

function getProductUnitPrice(price: string) {
  const parsed = Number.parseFloat(price.replace(',', '.').replace(/[^0-9.]/g, ''));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function DashboardOverviewClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    initializeProducts();
    setProducts(productsUtils.getAllProducts());
    setMounted(true);

    const handleStorage = () => setProducts(productsUtils.getAllProducts());
    window.addEventListener('storage', handleStorage);

    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const summaryCards = useMemo<SummaryCard[]>(() => {
    const totalProducts = products.length;
    const lowStockProducts = products.filter((product) => {
      const threshold = product.alertThreshold ?? 20;
      return product.stock > 0 && product.stock < threshold;
    }).length;
    const inventoryValue = products.reduce((sum, product) => sum + product.stock * getProductUnitPrice(product.price), 0);

    return [
      {
        label: 'Total Produits',
        value: String(totalProducts).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
        change: products.length > 0 ? `${products.length} produits enregistrés` : 'Aucun produit trouvé',
        icon: Box,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-indigo-100 text-indigo-700',
      },
      {
        label: 'Alertes Stock Bas',
        value: String(lowStockProducts),
        change: 'Produits à surveiller',
        icon: ShieldAlert,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-red-100 text-red-600',
      },
      {
        label: 'Valeur Stock',
        value: formatCompactEuro(inventoryValue),
        change: 'Valeur estimée du catalogue',
        icon: LineChart,
        tone: 'bg-white border-gray-200',
        iconTone: 'bg-blue-100 text-blue-700',
      },
    ];
  }, [products]);

  return (
    <main
      className={`min-h-full space-y-4 overflow-x-hidden bg-gray-50 p-3 sm:p-4 lg:p-5 transition-all duration-700 ease-out will-change-transform ${
        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      <section
        className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-4 transition-all duration-700 ease-out"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transitionDelay: mounted ? '0ms' : '0ms',
        }}
      >
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="text-[11px] text-gray-500">Tableau de Bord</div>
            <h1 className={`mt-1 text-lg font-semibold text-gray-900 sm:text-xl ${headingClass}`}>
              Bienvenue, voici un aperçu de votre activité logistique aujourd’hui.
            </h1>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button className="inline-flex h-8 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[11px] font-semibold text-gray-700 cursor-pointer">
              <Bell className="h-3.5 w-3.5" /> Support
            </button>
            <button className="inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-black px-3 text-[11px] font-semibold text-white cursor-pointer">
              <Download className="h-3.5 w-3.5" /> Exporter Rapport
            </button>
          </div>
        </div>
      </section>

      <section
        className="grid grid-cols-1 gap-2.5 xl:grid-cols-3 transition-all duration-700 ease-out"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transitionDelay: mounted ? '80ms' : '0ms',
        }}
      >
        {summaryCards.map((card) => (
          <SummaryCardView key={card.label} card={card} />
        ))}
      </section>

      <section
        className="transition-all duration-700 ease-out"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transitionDelay: mounted ? '140ms' : '0ms',
        }}
      >
        <TopRightHero />
      </section>

      <section
        className="transition-all duration-700 ease-out"
        style={{
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(12px)',
          transitionDelay: mounted ? '200ms' : '0ms',
        }}
      >
        <PriorityAlertTable />
      </section>
    </main>
  );
}