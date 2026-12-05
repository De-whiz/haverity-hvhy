import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authService } from "@/services/authService";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const user = await authService.login(email, password);
        set({ user, isAuthenticated: true });
        return user;
      },

      register: async (payload) => {
        const user = await authService.register(payload);
        set({ user, isAuthenticated: true });
        return user;
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),

      updateProfile: (patch) => {
        const current = get().user;
        if (!current) return null;
        const updated = { ...current, ...patch };
        authService.updateProfile(current.id, patch);
        set({ user: updated });
        return updated;
      },

      completeOnboarding: () => {
        const current = get().user;
        if (!current) return;
        authService.updateProfile(current.id, { onboardingComplete: true });
        set({ user: { ...current, onboardingComplete: true } });
      },
    }),
    {
      name: "hvhy-auth",
      version: 1,
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
