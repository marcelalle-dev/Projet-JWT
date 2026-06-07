import NewProductForm from '../../../components/dashboard/NewProductForm';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';

export const metadata = {
  title: 'Nouveau Produit - Pocket Logistics',
  description: 'Ajouter un produit au catalogue',
};

export default function NewProductPage() {
  return (
    <DashboardPageReveal className="min-h-full">
      <NewProductForm />
    </DashboardPageReveal>
  );
}
