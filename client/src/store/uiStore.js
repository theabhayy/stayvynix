import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      toggleTheme: () => {
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          return { theme: next };
        });
      },
      initTheme: () => {
        const { theme } = useUIStore.getState();
        document.documentElement.setAttribute('data-theme', theme);
      },

      // Modals
      authModalOpen: false,
      authModalTab: 'login',
      openAuthModal: (tab = 'login') => set({ authModalOpen: true, authModalTab: tab }),
      closeAuthModal: () => set({ authModalOpen: false }),

      searchOpen: false,
      toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),

      mobileMenuOpen: false,
      toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),

      // Notifications
      notifPanelOpen: false,
      toggleNotifPanel: () => set((s) => ({ notifPanelOpen: !s.notifPanelOpen })),

      // AI Assistant
      aiAssistantOpen: false,
      toggleAIAssistant: () => set((s) => ({ aiAssistantOpen: !s.aiAssistantOpen })),
    }),
    {
      name: 'stayvynix-ui',
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);

export default useUIStore;
