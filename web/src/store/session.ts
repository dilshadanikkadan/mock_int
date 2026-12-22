import { create } from 'zustand'

type SessionUiState = {
  activeSessionId: string | null
  setActiveSessionId: (id: string | null) => void
}

export const useSessionStore = create<SessionUiState>((set) => ({
  activeSessionId: null,
  setActiveSessionId: (activeSessionId) => set({ activeSessionId }),
}))