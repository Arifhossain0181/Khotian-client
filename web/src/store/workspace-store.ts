"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AppLocale = "bn" | "en";

type WorkspaceUiState = {
  activeWorkspaceId: string | null;
  locale: AppLocale;
  setActiveWorkspaceId: (id: string | null) => void;
  setLocale: (locale: AppLocale) => void;
};

export const useWorkspaceStore = create<WorkspaceUiState>()(
  persist(
    (set) => ({
      activeWorkspaceId: null,
      locale: "bn",
      setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: "khotian.workspace.ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeWorkspaceId: state.activeWorkspaceId,
        locale: state.locale,
      }),
    },
  ),
);
