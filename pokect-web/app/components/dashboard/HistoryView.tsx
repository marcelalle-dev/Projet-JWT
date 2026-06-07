import { activityItems } from './history-data';
import { ActivityItem } from './types';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Download,
  Filter,
  FolderGit2,
  HandCoins,
  Plus,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react';

function StatusBadge({ status }: { status: ActivityItem['status'] }) {
  if (status === 'Alerte') {
    return <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Alerte</span>;
  }

  return <span className="inline-flex px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Succès</span>;
}

function IconBadge({ icon }: { icon: ActivityItem['icon'] }) {
  const map = {
    stock: ArrowUpDown,
    product: Plus,
    alert: TriangleAlert,
    category: FolderGit2,
    invoice: HandCoins,
  } as const;

  const Icon = map[icon];

  return (
    <div className="h-8 w-8 rounded-md bg-gray-100 text-gray-600 text-sm flex items-center justify-center">
      <Icon className="w-4 h-4" />
    </div>
  );
}

function FilterSelect({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 w-full sm:min-w-50">
      <span className="text-xs text-gray-600">{label}</span>
      <select className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800">
        <option>{value}</option>
      </select>
    </div>
  );
}

export default function HistoryView() {
  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-6 bg-gray-50 min-h-full">
      <section className="rounded-lg border border-gray-300 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
          <FilterSelect label="Plage de dates" value="Aujourd'hui" />
          <FilterSelect label="Type d'action" value="Tous les types" />
          <FilterSelect label="Utilisateur" value="Tous les utilisateurs" />

          <div className="flex flex-wrap gap-3">
            <button className="h-11 px-6 rounded-md bg-[#0B2460] text-white text-sm font-semibold hover:bg-[#0A1C46] cursor-pointer inline-flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Appliquer
            </button>
            <button className="h-11 px-6 rounded-md border border-gray-300 bg-white text-gray-700 text-sm hover:bg-gray-50 cursor-pointer inline-flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Réinitialiser
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-gray-300 bg-white overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto">
        <table className="w-full min-w-225">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr className="text-left text-xs text-gray-600 uppercase tracking-wide">
              <th className="px-4 py-3 font-semibold">Icon</th>
              <th className="px-4 py-3 font-semibold">Date & heure</th>
              <th className="px-4 py-3 font-semibold">Utilisateur</th>
              <th className="px-4 py-3 font-semibold">Action / Description</th>
              <th className="px-4 py-3 font-semibold">Détails</th>
              <th className="px-4 py-3 font-semibold">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {activityItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4"><IconBadge icon={item.icon} /></td>
                <td className="px-4 py-4 text-sm text-gray-800">{item.date}</td>
                <td className="px-4 py-4 text-sm text-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-gray-200 text-[10px] text-gray-700 flex items-center justify-center">{item.userInitials}</span>
                    <span>{item.userName}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm">
                  <p className={`font-semibold ${item.status === 'Alerte' ? 'text-red-600' : 'text-gray-900'}`}>{item.actionTitle}</p>
                  <p className="text-gray-600">{item.actionDescription}</p>
                </td>
                <td className="px-4 py-4 text-sm text-gray-700">{item.detail}</td>
                <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-4 py-4">
          <p className="text-xs text-gray-600">Affichage de 1 à 10 sur 458 actions</p>
          <div className="flex items-center gap-2">
            <button className="h-8 w-8 rounded border border-gray-300 text-sm hover:bg-gray-100 cursor-pointer inline-flex items-center justify-center"><ArrowLeft className="w-4 h-4" /></button>
            <button className="h-8 w-8 rounded bg-[#0B2460] text-white text-sm cursor-pointer">1</button>
            <button className="h-8 w-8 rounded border border-gray-300 text-sm hover:bg-gray-100 cursor-pointer">2</button>
            <button className="h-8 w-8 rounded border border-gray-300 text-sm hover:bg-gray-100 cursor-pointer">3</button>
            <button className="h-8 w-8 rounded border border-gray-300 text-sm hover:bg-gray-100 cursor-pointer inline-flex items-center justify-center"><ArrowRight className="w-4 h-4" /></button>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap justify-end gap-3">
        <button className="h-10 px-4 rounded-md border border-gray-400 text-gray-700 text-sm hover:bg-gray-100 cursor-pointer inline-flex items-center gap-2">
          <Download className="w-4 h-4" />
          Exporter PDF
        </button>
        <button className="h-10 px-4 rounded-md bg-[#334155] text-white text-sm hover:bg-[#1f2937] cursor-pointer inline-flex items-center gap-2">
          <Download className="w-4 h-4" />
          Exporter Excel (CSV)
        </button>
      </section>
    </main>
  );
}
