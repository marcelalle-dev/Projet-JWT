'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, HelpCircle, LogOut, Menu, Search, User as UserIcon, Settings2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { dashboardPageTitles } from './navigation';
import type { User } from '@/app/lib/auth';
import { authUtils } from '@/app/lib/auth';

type TopbarProps = {
  onMenuClick: () => void;
};

export default function Topbar({ onMenuClick }: TopbarProps) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const pageTitle = dashboardPageTitles[pathname] ?? "Historique d'Activité";

  const notifications = [
    {
      title: 'Stock faible détecté',
      message: 'Câblage Haute Tension 5m est sous le seuil critique.',
      time: 'Il y a 5 min',
    },
    {
      title: 'Nouvelle facture générée',
      message: 'La commande CMD-88942 a été validée.',
      time: 'Il y a 18 min',
    },
    {
      title: 'Synchronisation terminée',
      message: 'Les données stocks ont été mises à jour.',
      time: 'Il y a 1 h',
    },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const user = authUtils.getCurrentUser();
    setCurrentUser(user);
  }, []);

  const handleLogout = () => {
    authUtils.logout();
    router.push('/auth/login');
  };

  const getInitials = () => {
    if (!currentUser) return '??';
    const names = currentUser.fullName.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-30 h-16 sm:h-20 border-b border-gray-200 bg-white flex items-center justify-between px-3 sm:px-6 lg:px-8 gap-2 sm:gap-4">
      <button
        type="button"
        onClick={onMenuClick}
        className="lg:hidden h-10 w-10 rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-gray-50 flex items-center justify-center transition-colors"
        aria-label="Ouvrir le menu"
      >
        <Menu className="w-4 h-4" />
      </button>

      <div className="hidden lg:flex w-full max-w-md relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Rechercher une action, un utilisateur..."
          className="w-full h-11 rounded-md border border-gray-300 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
        />
      </div>

      <h1 className="flex-1 text-center text-sm sm:text-lg lg:text-[34px] font-semibold text-gray-900 [font-family:var(--font-poppins)] truncate px-2">
        {pageTitle}
      </h1>

      <div className="flex items-center gap-2 sm:gap-3">
        <div ref={notificationRef} className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((value) => !value)}
            className="relative h-10 w-10 rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm hover:text-[#0B2460] hover:border-blue-200 hover:bg-blue-50 cursor-pointer inline-flex items-center justify-center transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -right-1 -top-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-white">
              3
            </span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">Notifications</p>
                <span className="text-xs text-gray-500">3 nouvelles</span>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification, index) => (
                  <div
                    key={notification.title}
                    className={`px-4 py-3 hover:bg-gray-50 ${index !== notifications.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-500" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                        <p className="text-sm text-gray-600 mt-0.5">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-2">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                <button className="w-full text-sm font-semibold text-[#0B2460] hover:text-[#08193f] cursor-pointer">
                  Voir toutes les notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <button className="h-10 w-10 rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm hover:text-[#0B2460] hover:border-blue-200 hover:bg-blue-50 cursor-pointer inline-flex items-center justify-center transition-colors">
          <HelpCircle className="w-4 h-4" />
        </button>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu((value) => !value)}
            className="h-10 w-10 rounded-full bg-blue-100 text-blue-900 text-sm font-semibold flex items-center justify-center shadow-sm hover:bg-blue-200 cursor-pointer transition-colors"
          >
            {getInitials()}
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">{currentUser?.fullName || 'Utilisateur'}</p>
                <p className="text-xs text-gray-500">{currentUser?.role || 'Utilisateur'}</p>
              </div>

              <div className="py-2">
                <Link
                  href="/dashboard/profil"
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 cursor-pointer inline-flex items-center gap-3"
                  onClick={() => setShowProfileMenu(false)}
                >
                  <UserIcon className="w-4 h-4" />
                  Mon profil
                </Link>
                <Link
                  href="/dashboard/parametres"
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 cursor-pointer inline-flex items-center gap-3"
                  onClick={() => setShowProfileMenu(false)}
                >
                  <Settings2 className="w-4 h-4" />
                  Paramètres
                </Link>
              </div>

              <div className="border-t border-gray-100 p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 cursor-pointer inline-flex items-center gap-3"
                >
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
