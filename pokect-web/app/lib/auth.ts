import { getWithAuth, postJson } from './api';

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

type AuthResponse = {
  accessToken: string;
  user: User;
};

type ForgotPasswordResponse = {
  message: string;
};

const STORAGE_KEY = 'pocket_user';
const TOKEN_STORAGE_KEY = 'pocket_access_token';

export const authUtils = {
  // Enregistre la session complète après login/register
  // (profil utilisateur + token JWT)
  setSession: (payload: AuthResponse) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.user));
      localStorage.setItem(TOKEN_STORAGE_KEY, payload.accessToken);
    }
  },

  // Rétrocompatibilité: garde l'écriture user seule si nécessaire
  setCurrentUser: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    }
  },

  // Lit le profil utilisateur stocké en local
  getCurrentUser: (): User | null => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  },

  // Lit le token JWT stocké en local
  getAccessToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    }

    return null;
  },

  // Authentification (succès: token + user, échec: ApiError)
  login: (email: string, password: string) => {
    return postJson<AuthResponse>('/auth/login', { email, password });
  },

  // Inscription (succès: token + user, échec: ApiError)
  register: (fullName: string, email: string, password: string) => {
    return postJson<AuthResponse>('/auth/register', { fullName, email, password });
  },

  // Déclenche la demande de réinitialisation de mot de passe
  forgotPassword: (email: string) => {
    return postJson<ForgotPasswordResponse>('/auth/forgot-password', { email });
  },

  // Vérifie la validité de la session via une route protégée
  // et invalide le stockage local si le token est expiré/invalide
  verifySession: async (): Promise<boolean> => {
    const token = authUtils.getAccessToken();

    if (!token) {
      return false;
    }

    try {
      await getWithAuth('/users', token);
      return true;
    } catch {
      authUtils.logout();
      return false;
    }
  },

  // Déconnexion locale
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  },

  // Indique si les deux éléments de session sont présents
  isLoggedIn: (): boolean => {
    return authUtils.getCurrentUser() !== null && authUtils.getAccessToken() !== null;
  },
};
