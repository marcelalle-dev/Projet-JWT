"use client";

import { useEffect, useState } from 'react';

const values = [24, 38, 32, 56, 44, 60, 48];
const labels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function OverviewChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-gray-900 [font-family:var(--font-poppins)]">Flux de Stock (7 Jours)</h2>
        <button className="inline-flex h-8 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-[11px] font-semibold text-gray-700 cursor-pointer">
          Dernière Semaine
        </button>
      </div>

      <div className="mt-4 flex h-72 items-end gap-3 rounded-xl bg-[linear-gradient(180deg,rgba(249,250,251,0.65),rgba(255,255,255,0.2))] p-4">
        {values.map((value, index) => {
          const height = `${Math.max(36, value * 3)}px`;

          return (
            <div key={labels[index]} className="flex flex-1 flex-col items-center gap-2">
              <div className="relative flex h-56 w-full items-end justify-center overflow-hidden">
                <div
                  className="w-10 rounded-t-xl bg-[linear-gradient(180deg,#dbeafe,#93c5fd)] shadow-sm transition-all duration-700 ease-out"
                  style={{
                    height: mounted ? height : '0px',
                    opacity: mounted ? 1 : 0.6,
                    transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                    transitionDelay: `${index * 70}ms`,
                  }}
                />
              </div>
              <span className="text-[11px] text-gray-500">{labels[index]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
