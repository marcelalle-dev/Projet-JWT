export type DashboardNavItem = {
  label: string;
  href: string;
};

export const dashboardNavItems: DashboardNavItem[] = [
  { label: 'Dashboard', href: '/dashboard/apercu' },
  { label: 'Produits', href: '/dashboard/produits' },
  { label: 'Stocks', href: '/dashboard/stocks' },
  { label: 'Catégories', href: '/dashboard/categories' },
  { label: 'Comptabilité', href: '/dashboard/comptabilite' },
  { label: 'Historique', href: '/dashboard/historique' },
  { label: 'Paramètres', href: '/dashboard/parametres' },
];

export const dashboardPageTitles: Record<string, string> = {
  '/dashboard/apercu': 'Tableau de Bord',
  '/dashboard/produits': 'Produits',
  '/dashboard/produits/nouveau': 'Nouveau Produit',
  '/dashboard/stocks': 'Stocks',
  '/dashboard/categories': 'Catégories',
  '/dashboard/comptabilite': 'Comptabilité',
  '/dashboard/historique': "Historique d'Activité",
  '/dashboard/profil': 'Profil',
  '/dashboard/parametres': 'Paramètres',
};
