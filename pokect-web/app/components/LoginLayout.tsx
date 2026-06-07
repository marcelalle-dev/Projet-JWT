'use client';

import Image from 'next/image';
import { ReactNode } from 'react';

interface LoginLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  backgroundImage?: string;
  compact?: boolean;
}

export default function LoginLayout({
  children,
  title = "Bienvenue",
  description = "Accédez à l'Assistant Logistique Pocket.",
  backgroundImage = '/warehouse-login.jpg',
  compact = false,
}: LoginLayoutProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen lg:h-screen bg-gray-50">
      {/* Left Section - Branding */}
      <div className={`hidden lg:flex flex-col justify-between bg-black text-white relative overflow-hidden ${compact ? 'p-8 xl:p-10' : 'p-12 xl:p-16'}`}>
        <div className="absolute inset-0 overflow-hidden z-0 scale-105">
          <Image
            src={backgroundImage}
            alt=""
            fill
            className="object-cover bg-center"
            priority
          />
        </div>
        {/* Background Image Overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-black/40 to-black/75 z-0"></div>
        <div className="absolute inset-0 opacity-10">
          <svg
            className="w-full h-full"
            viewBox="0 0 400 600"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="400" height="600" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10 xl:mb-16">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-xl">📦</span>
            </div>
            <span className="text-2xl font-bold tracking-tight">Pocket Logistics</span>
          </div>

          {/* Marketing Text */}
          <div>
            <h2 className="text-4xl xl:text-5xl font-bold mb-4 xl:mb-6 leading-tight font-poppins">
              Optimisez votre chaîne logistique en temps réel.
            </h2>
            <p className="text-gray-300 text-base xl:text-lg leading-relaxed max-w-lg font-light">
              L&apos;outil de précision conçu pour les gestionnaires d&apos;entrepôts exigeants. Fiabilité, clarté et rapidit&eacute; d&apos;ex&eacute;cution.
            </p>
          </div>
        </div>

        {/* Footer - Trust Badge */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex -space-x-3">
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-blue-600 border-2 border-black"></div>
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-gray-400 to-gray-600 border-2 border-black"></div>
            <div className="w-10 h-10 rounded-full bg-linear-to-br from-purple-400 to-purple-600 border-2 border-black"></div>
          </div>
          <span className="text-sm text-gray-400">+500 entreprises nous font confiance</span>
        </div>
      </div>

      {/* Right Section - Form */}
      <div className={`flex flex-col justify-center items-center bg-white px-4 py-6 sm:px-6 sm:py-8 ${compact ? 'lg:px-10 lg:py-4' : 'lg:p-16'}`}>
        <div className="w-full max-w-md lg:max-h-screen lg:overflow-y-auto lg:pr-1">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-5 sm:mb-6">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">📦</span>
            </div>
            <span className="text-xl font-bold">Pocket Logistics</span>
          </div>

          {/* Form Title */}
          <div className={compact ? 'mb-4 sm:mb-5' : 'mb-6 sm:mb-8'}>
            <h2 className={`font-bold text-gray-900 mb-2 sm:mb-3 font-poppins ${compact ? 'text-2xl sm:text-3xl' : 'text-3xl'}`}>
              {title}
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              {description}
            </p>
          </div>

          {/* Form */}
          {children}
        </div>
      </div>
    </div>
  );
}
