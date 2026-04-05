import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            token: null,
            login: (userData, token) => set({ user: userData, token }),
            logout: () => set({ user: null, token: null }),
            updatePreferences: (prefs) => set((state) => ({ user: { ...state.user, preferences: prefs } }))
        }),
        {
            name: 'auth-storage',
        }
    )
);
