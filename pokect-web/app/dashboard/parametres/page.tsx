import {
  BellRing,
  CheckCircle2,
  Globe2,
  LockKeyhole,
  MonitorCog,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCog,
} from 'lucide-react';
import DashboardPageReveal from '@/app/components/dashboard/DashboardPageReveal';

const sections = [
  {
    title: 'Compte',
    description: 'Gérez vos informations de base et votre mot de passe.',
    icon: ShieldCheck,
  },
  {
    title: 'Notifications',
    description: 'Choisissez les alertes que vous recevez sur le tableau de bord.',
    icon: BellRing,
  },
  {
    title: 'Apparence',
    description: 'Ajustez l’expérience visuelle et les préférences d’affichage.',
    icon: Palette,
  },
  {
    title: 'Langue & région',
    description: 'Définissez la langue, le fuseau horaire et les formats locaux.',
    icon: Globe2,
  },
];

const toggles = [
  { label: 'Alertes stock faible', checked: true },
  { label: 'Emails de synthèse hebdomadaires', checked: false },
  { label: 'Mode sombre automatique', checked: false },
  { label: 'Afficher les montants en HT', checked: true },
];

const complianceItems = [
  'Authentification à deux facteurs activée',
  'Session chiffrée et vérifiée',
  'Historique des connexions disponible',
];

const shortcuts = [
  { label: 'Compte', value: 'Administrateur', icon: UserCog },
  { label: 'Notifications', value: '4 règles actives', icon: BellRing },
  { label: 'Sécurité', value: '2FA activée', icon: ShieldCheck },
];

export const metadata = {
  title: 'Paramètres - Pocket Logistics',
  description: 'Configuration du compte et des préférences',
};

export default function SettingsPage() {
  return (
    <DashboardPageReveal className="min-h-full bg-gray-50 p-4 sm:p-6 lg:p-8">
      <main className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="relative bg-[linear-gradient(135deg,#0B2460_0%,#123c8a_55%,#1d4ed8_100%)] px-6 py-7 sm:px-8 sm:py-8 text-white">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_36%),radial-gradient(circle_at_bottom_left,rgba(96,165,250,0.24),transparent_28%)]" />
              <div className="relative flex flex-col gap-5">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5" /> Centre de configuration
                </div>

                <div className="max-w-2xl">
                  <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl [font-family:var(--font-poppins)]">
                    Paramètres du compte
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                    Une interface plus claire pour piloter vos préférences, votre sécurité et vos options d’expérience utilisateur.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#0B2460] shadow-lg shadow-black/10 transition-transform hover:-translate-y-0.5 cursor-pointer">
                    <SlidersHorizontal className="h-4 w-4" /> Enregistrer les changements
                  </button>
                  <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/15 cursor-pointer">
                    <LockKeyhole className="h-4 w-4" /> Vérifier la sécurité
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-7 sm:px-8 lg:border-t-0 lg:border-l">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Vue d’ensemble</p>
              <div className="mt-4 space-y-4">
                {shortcuts.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-900">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> État de conformité
                </div>
                <ul className="mt-3 space-y-2 text-sm text-emerald-900/90">
                  {complianceItems.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Organisation</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Sections de configuration</h2>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {sections.map((section) => {
                const Icon = section.icon;

                return (
                  <div
                    key={section.title}
                    className="group rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-900 ring-1 ring-blue-100 transition-transform group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900">{section.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{section.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Préférences</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Réglages rapides</h2>
                </div>
                <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  4 paramètres
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {toggles.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-1 text-xs text-slate-500">Optimisé pour un usage professionnel.</p>
                    </div>
                    <div
                      className={`h-6 w-11 rounded-full p-1 transition-colors ${item.checked ? 'bg-emerald-500' : 'bg-slate-300'}`}
                      aria-hidden="true"
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${item.checked ? 'translate-x-5' : 'translate-x-0'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Sécurité</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900 [font-family:var(--font-poppins)]">Appareil & accès</h2>
                </div>
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
              </div>

              <div className="mt-5 grid gap-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-3 text-sm font-medium text-slate-800">
                    <MonitorCog className="h-4 w-4 text-slate-500" /> Dernier appareil connecté
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Ubuntu / Chrome • Paris, France • il y a 2 heures</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Session</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">Active et protégée</p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">2FA</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">Authentification activée</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </DashboardPageReveal>
  );
}
