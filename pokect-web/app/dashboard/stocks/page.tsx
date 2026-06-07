import StocksPageClient from '@/app/components/dashboard/StocksPageClient';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';

export const metadata = {
  title: 'Stocks - Pocket Logistics',
  description: 'Suivi des stocks, ruptures et zones de stockage',
};

export default function DashboardStocksPage() {
  return (
    <DashboardPageReveal className="min-h-full">
      <StocksPageClient />
    </DashboardPageReveal>
  );
}
