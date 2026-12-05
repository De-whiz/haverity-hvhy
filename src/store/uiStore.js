import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useUiStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),
      setMobileNav: (value) => set({ mobileNavOpen: value }),
    }),
    { name: "hvhy-ui", partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed }) }
  )
);
