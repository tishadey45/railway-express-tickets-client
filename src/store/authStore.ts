import { create } from "zustand";

// Minimal authentication store. Only the structure is set up in Phase 1;
// login/logout and persistence are implemented in a later phase.
interface AuthState {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  setAccessToken: (token) => set({ accessToken: token }),
  clear: () => set({ accessToken: null }),
}));
