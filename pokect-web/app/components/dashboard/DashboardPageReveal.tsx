'use client';

import { useEffect, useState, type ReactNode } from 'react';

type DashboardPageRevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

export default function DashboardPageReveal({ children, className = '', delayMs = 0 }: DashboardPageRevealProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className={`transition-all duration-700 ease-out will-change-transform ${className}`}
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? 'translateY(0)' : 'translateY(12px)',
        transitionDelay: mounted ? `${delayMs}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}
