import HistoryView from '@/app/components/dashboard/HistoryView';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';

export const metadata = {
  title: "Historique d'Activité - Pocket Logistics",
  description: "Suivi des actions utilisateurs et système",
};

export default function DashboardHistoryPage() {
  return (
    <DashboardPageReveal className="min-h-full">
      <HistoryView />
    </DashboardPageReveal>
  );
}
