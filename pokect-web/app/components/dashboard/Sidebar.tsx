'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import {
  Boxes,
  Box,
  ChartColumn,
  CircleDollarSign,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutGrid,
  Settings,
  Tags,
  UserCircle2,
} from 'lucide-react';
import { dashboardNavItems } from './navigation';
import type { User } from '@/app/lib/auth';
import { authUtils } from '@/app/lib/auth';

const iconByHref: Record<string, ComponentType<{ className?: string }>> = {
  '/dashboard/apercu': LayoutGrid,
  '/dashboard/produits': Box,
  '/dashboard/stocks': Boxes,
  '/dashboard/categories': Tags,
  '/dashboard/comptabilite': CircleDollarSign,
  '/dashboard/historique': History,
  '/dashboard/parametres': Settings,
};

type SidebarProps = {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
};

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    setCurrentUser(user);
  }, []);

  return (
    <>
      {/* Overlay mobile */}
      <button
        type="button"
        aria-label="Fermer le menu"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0B2460] text-white flex flex-col justify-between py-6 border-r border-[#173A80] h-screen overflow-hidden transform transition-transform duration-300 ease-out will-change-transform lg:translate-x-0 lg:flex lg:sticky lg:top-0 lg:transition-[width] lg:duration-500 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        } ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={`flex items-center ${collapsed ? 'justify-center lg:justify-center' : 'justify-between'} px-5 mb-8`}>
            <div className={`flex items-center gap-3 ${collapsed ? 'lg:gap-0' : ''}`}>
              <div className="w-9 h-9 rounded-lg bg-[#3B82F6] flex items-center justify-center text-sm font-bold shadow-md">
                <ChartColumn className="w-4 h-4" />
              </div>
              <div className={`min-w-0 overflow-hidden transition-all duration-300 ${collapsed ? 'lg:w-0 lg:opacity-0' : 'lg:w-auto lg:opacity-100'}`}>
                <p className="text-3xl leading-none [font-family:var(--font-poppins)] font-semibold">LogiTrack</p>
                <p className="text-xs text-blue-200">Système de Précision</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="lg:hidden h-9 w-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
              aria-label="Fermer la sidebar"
            >
              ×
            </button>

            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:inline-flex h-9 w-9 ml-2 rounded-full bg-white/10 text-white items-center justify-center hover:bg-white/20 transition-colors"
              aria-label={collapsed ? 'Ouvrir la sidebar' : 'Réduire la sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <nav className="space-y-1 px-2 pb-4">
            {dashboardNavItems.map((item) => {
              const Icon = iconByHref[item.href] ?? LayoutGrid;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center rounded-md px-3 py-2.5 text-sm transition-colors ${
                    collapsed ? 'justify-center lg:justify-center gap-0' : 'gap-3'
                  } ${
                    isActive
                      ? 'bg-[#0A1C46] text-white'
                      : 'text-blue-100 hover:bg-[#102E72]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${collapsed ? 'lg:w-0 lg:opacity-0' : 'lg:w-auto lg:opacity-100'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={`px-4 ${collapsed ? 'lg:px-3' : ''}`}>
          <div className="rounded-lg border border-[#23407f] bg-[#0A1C46] p-3">
            <p className="text-[10px] uppercase tracking-wide text-blue-200 mb-2">Utilisateur</p>
            <div className={`flex items-center ${collapsed ? 'justify-center lg:justify-center' : 'gap-2.5'}`}>
              <UserCircle2 className="w-8 h-8 text-blue-200" />
              <div className={`overflow-hidden transition-all duration-300 ${collapsed ? 'lg:w-0 lg:opacity-0' : 'lg:w-auto lg:opacity-100'}`}>
                <p className="text-sm font-semibold leading-tight">{currentUser?.fullName || 'Utilisateur'}</p>
                <p className="text-xs text-blue-200">{currentUser?.role || 'Utilisateur'}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
