import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  sidebarCollapsed: boolean;
  themeMode: 'light' | 'dark';
  commandPaletteOpen: boolean;
  // onboarding
  onboardingDone: boolean;
  monthlyBudget: number;
  activeCategories: string[];
  // actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  toggleTheme: () => void;
  setCommandPaletteOpen: (v: boolean) => void;
  completeOnboarding: (budget: number, categories: string[]) => void;
  resetOnboarding: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      themeMode: 'light',
      commandPaletteOpen: false,
      onboardingDone: false,
      monthlyBudget: 2000,
      activeCategories: [],
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      toggleTheme: () =>
        set((s) => ({ themeMode: s.themeMode === 'light' ? 'dark' : 'light' })),
      setCommandPaletteOpen: (v) => set({ commandPaletteOpen: v }),
      completeOnboarding: (budget, categories) =>
        set({ onboardingDone: true, monthlyBudget: budget, activeCategories: categories }),
      resetOnboarding: () => set({ onboardingDone: false }),
    }),
    { name: 'expense-ui' }
  )
);
