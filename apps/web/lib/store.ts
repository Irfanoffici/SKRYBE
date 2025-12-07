import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: string;
    email: string;
}

interface AppState {
    // User state
    user: User | null;
    setUser: (user: User | null) => void;

    // UI state
    sidebarOpen: boolean;
    toggleSidebar: () => void;

    // Whiteboard state
    currentNotebookId: string | null;
    currentPageId: string | null;
    setCurrentNotebook: (notebookId: string, pageId: string | null) => void;

    // AI state
    aiMode: 'cheat' | 'learn' | 'tutor';
    setAiMode: (mode: 'cheat' | 'learn' | 'tutor') => void;

    // Loading states
    isLoading: boolean;
    setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // User
            user: null,
            setUser: (user) => set({ user }),

            // UI
            sidebarOpen: true,
            toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

            // Whiteboard
            currentNotebookId: null,
            currentPageId: null,
            setCurrentNotebook: (notebookId, pageId) =>
                set({ currentNotebookId: notebookId, currentPageId: pageId }),

            // AI
            aiMode: 'learn',
            setAiMode: (mode) => set({ aiMode: mode }),

            // Loading
            isLoading: false,
            setLoading: (loading) => set({ isLoading: loading }),
        }),
        {
            name: 'skrybe-storage',
            partialize: (state) => ({
                sidebarOpen: state.sidebarOpen,
                aiMode: state.aiMode,
            }),
        }
    )
);
