// Utilitaire pour gérer les utilisateurs enregistrés

import type { User } from './auth';

const USERS_STORAGE_KEY = 'pocket_users';

export const generateId = () => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const usersUtils = {
  // Obtenir tous les utilisateurs
  getAllUsers: (): User[] => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  },

  // Créer un nouvel utilisateur
  createUser: (fullName: string, email: string, password: string): User => {
    const users = usersUtils.getAllUsers();
    const newUser: User = {
      id: generateId(),
      fullName,
      email,
      role: 'Employee', // Rôle par défaut
    };
    users.push({ ...newUser, ...{ password } }); // On ajoute password pour la validation
    if (typeof window !== 'undefined') {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }
    return newUser;
  },

  // Trouver un utilisateur par email
  findUserByEmail: (email: string): (User & { password?: string }) | null => {
    const users = usersUtils.getAllUsers() as (User & { password?: string })[];
    return users.find((user) => user.email === email) || null;
  },

  // Vérifier si un utilisateur existe déjà
  userExists: (email: string): boolean => {
    return usersUtils.findUserByEmail(email) !== null;
  },
};
