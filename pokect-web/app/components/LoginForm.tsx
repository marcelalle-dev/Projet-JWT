'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authUtils } from '@/app/lib/auth';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      // Si une session existe déjà et qu'elle est valide, on évite
      // d'afficher le formulaire de login
      if (!authUtils.isLoggedIn()) {
        return;
      }

      const isValid = await authUtils.verifySession();
      if (isValid) {
        router.replace('/dashboard/apercu');
      }
    };

    void checkAuth();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      // Authentification via API
      const result = await authUtils.login(email.trim(), password);

      // Stockage local de la session (user + token)
      authUtils.setSession(result);

      // Message succès + redirection dashboard
      setSuccessMessage('Connexion réussie. Redirection vers le dashboard...');
      router.push('/dashboard/apercu');
    } catch (caughtError) {
      // Message d'erreur backend (ou fallback)
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Impossible de se connecter. Veuillez réessayer.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="space-y-4 sm:space-y-5">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-gray-700 mb-1.5 sm:mb-2 uppercase tracking-wide">
            Adresse E-mail
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <input
              id="email"
              type="email"
              placeholder="nom@entreprise.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 sm:py-3 bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors text-gray-900 placeholder:text-gray-400 text-base"
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <div className="flex justify-between items-center mb-1.5 sm:mb-2 gap-2">
            <label htmlFor="password" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
              Mot de passe
            </label>
            <a
              href="/auth/forgot-password"
              className="text-[11px] sm:text-xs text-blue-600 hover:text-blue-700 font-semibold hover:underline whitespace-nowrap"
            >
              Mot de passe oublié ?
            </a>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-12 py-2.5 sm:py-3 bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors text-gray-900 placeholder:text-gray-400 text-base"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center pt-1.5 sm:pt-2">
          <input
            id="remember"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
          <label htmlFor="remember" className="ml-3 text-sm text-gray-700 font-medium leading-tight">
            Rester connecté
          </label>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-700 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white font-bold py-2.5 sm:py-3 rounded-lg hover:bg-gray-900 active:bg-gray-950 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base mt-4 sm:mt-6"
        >
          {loading ? 'Connexion en cours...' : 'SE CONNECTER'}
          {!loading && (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          )}
        </button>

        {/* Links */}
        <div className="pt-3 sm:pt-4 space-y-2.5 sm:space-y-3 text-center text-xs sm:text-sm text-gray-600">
          <p>
            Pas encore de compte ?{' '}
            <a
              href="/auth/register"
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
            >
              S'inscrire
            </a>
          </p>
          <p>
            Besoin d'un accès ?{' '}
            <a
              href="#"
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
            >
              Contactez l'administrateur
            </a>
          </p>
        </div>
      </div>
    </form>
  );
}
