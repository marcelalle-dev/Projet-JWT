'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from '@/app/components/dashboard/Sidebar';
import Topbar from '@/app/components/dashboard/Topbar';
import { authUtils } from '@/app/lib/auth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isContentReady, setIsContentReady] = useState(false);

  useEffect(() => {
    const validateAccess = async () => {
      // Protection client: sans session valide, retour vers login
      if (!authUtils.isLoggedIn()) {
        router.replace('/auth/login');
        return;
      }

      const validSession = await authUtils.verifySession();
      if (!validSession) {
        router.replace('/auth/login');
        return;
      }

      setIsCheckingSession(false);
    };

    void validateAccess();
  }, [router]);

  useEffect(() => {
    if (isCheckingSession) {
      return;
    }

    setIsContentReady(false);
    const frame = requestAnimationFrame(() => {
      setIsContentReady(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname, isCheckingSession]);

  if (isCheckingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-sm font-medium text-gray-600">Vérification de la session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 lg:flex lg:h-screen lg:overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((value) => !value)}
      />

      <div className="flex-1 min-w-0 lg:h-screen lg:overflow-hidden lg:flex lg:flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <div
          className={`flex-1 min-h-0 overflow-y-auto transition-all duration-500 ease-out will-change-transform ${
            isContentReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
