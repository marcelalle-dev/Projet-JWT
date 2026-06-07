import { LayoutTemplate } from 'lucide-react';
import DashboardPageReveal from './DashboardPageReveal';

type PagePlaceholderProps = {
  title: string;
  description: string;
};

export default function PagePlaceholder({ title, description }: PagePlaceholderProps) {
  return (
    <DashboardPageReveal className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      <main>
        <section className="rounded-lg border border-dashed border-gray-300 bg-white p-6 sm:p-10 flex flex-col items-center text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
            <LayoutTemplate className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2 [font-family:var(--font-poppins)]">{title}</h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl">{description}</p>
        </section>
      </main>
    </DashboardPageReveal>
  );
}
