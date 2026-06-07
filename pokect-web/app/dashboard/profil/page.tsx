import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Edit3,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Clock3,
  KeyRound,
  UserCircle2,
} from 'lucide-react';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';

const personalInfo = [
  { label: 'Nom complet', value: 'Jean Dupont' },
  { label: 'Poste', value: 'Administrateur Système' },
  { label: 'Email', value: 'jean.dupont@logitrack.com' },
  { label: 'Téléphone', value: '+33 6 12 34 56 78' },
  { label: 'Localisation', value: 'Paris, France' },
  { label: 'Dernière connexion', value: 'Aujourd’hui à 08:42' },
];

const activityStats = [
  { label: 'Actions ce mois', value: '148' },
  { label: 'Connexions réussies', value: '32' },
  { label: 'Alertes traitées', value: '7' },
];

const profileHighlights = [
  'Toujours à jour sur les alertes critiques',
  'Accès complet aux modules logistiques',
  'Historique d’activité disponible',
];

const recentActivity = [
  { title: 'Connexion réussie', detail: 'Aujourd’hui • 08:42', tone: 'bg-emerald-100 text-emerald-700' },
  { title: 'Alerte stock traitée', detail: 'Hier • 16:10', tone: 'bg-blue-100 text-blue-700' },
  { title: 'Paramètre mis à jour', detail: 'Hier • 11:05', tone: 'bg-amber-100 text-amber-700' },
];

export const metadata = {
  title: 'Profil - Pocket Logistics',
  description: 'Profil utilisateur et informations du compte',
};

export default function ProfilePage() {
  return (
    <DashboardPageReveal className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      <main className="space-y-6">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
              <div className="h-20 w-20 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center shadow-sm">
                <UserCircle2 className="h-12 w-12" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 [font-family:var(--font-poppins)] break-words">Profil utilisateur</h1>
                </div>

                <p className="text-sm text-slate-500">Résumé du profil et activité récente</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Identité</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Informations personnelles</h2>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
                <CalendarDays className="h-4 w-4" /> Mise à jour récente
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {personalInfo.map((item) => (
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-blue-200 hover:bg-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Sécurité</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Compte protégé</h2>
                </div>
                <KeyRound className="h-5 w-5 text-blue-700" />
              </div>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> Mot de passe
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Dernière modification il y a 28 jours.</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-3 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> Double authentification
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Activée sur ce compte.</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Activité récente</p>
              <div className="mt-4 space-y-3">
                {recentActivity.map((item) => (
                  <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <span className={`mt-1 h-2.5 w-2.5 rounded-full ${item.tone}`} />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>
    </DashboardPageReveal>
  );
}
