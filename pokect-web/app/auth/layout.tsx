"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authUtils } from '@/app/lib/auth';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const redirectIfAuthenticated = async () => {
      // Si l'utilisateur est déjà connecté, on l'envoie sur le dashboard
      if (!authUtils.isLoggedIn()) {
        return;
      }

      const validSession = await authUtils.verifySession();
      if (validSession) {
        router.replace('/dashboard/apercu');
      }
    };

    void redirectIfAuthenticated();
  }, [router]);

  return <>{children}</>;
}
