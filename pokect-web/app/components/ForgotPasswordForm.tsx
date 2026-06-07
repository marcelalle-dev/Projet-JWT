'use client';

import { useState } from 'react';
import { authUtils } from '@/app/lib/auth';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage("L'adresse e-mail est requise");
      return;
    }

    setLoading(true);

    try {
      // Envoie la demande à l'API (message neutre côté backend)
      const result = await authUtils.forgotPassword(email.trim());
      setSuccessMessage(result.message);
    } catch (caughtError) {
      // Message d'erreur technique (réseau/API indisponible)
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Impossible de traiter la demande. Veuillez réessayer.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="space-y-4 sm:space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-gray-700 mb-1.5 sm:mb-2 uppercase tracking-wide"
          >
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
              onChange={(event) => setEmail(event.target.value)}
              className="w-full pl-12 pr-4 py-2.5 sm:py-3 bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors text-gray-900 placeholder:text-gray-400 text-base"
              required
            />
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{errorMessage}</p>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-700 font-medium">{successMessage}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white font-bold py-2.5 sm:py-3 rounded-lg hover:bg-gray-900 active:bg-gray-950 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base mt-4 sm:mt-6"
        >
          {loading ? 'Envoi en cours...' : 'ENVOYER LE LIEN'}
        </button>

        <div className="pt-3 sm:pt-4 text-center text-xs sm:text-sm text-gray-600">
          <a
            href="/auth/login"
            className="text-blue-600 hover:text-blue-700 font-semibold hover:underline"
          >
            Retour à la connexion
          </a>
        </div>
      </div>
    </form>
  );
}
