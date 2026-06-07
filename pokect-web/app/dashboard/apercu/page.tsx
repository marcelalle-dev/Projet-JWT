import DashboardOverviewClient from '@/app/components/dashboard/DashboardOverviewClient';

export const metadata = {
  title: 'Aperçu - Pocket Logistics',
  description: 'Vue d’ensemble de l’activité logistique du jour',
};

export default function DashboardOverviewPage() {
  return <DashboardOverviewClient />;
}