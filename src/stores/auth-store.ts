import axios from "axios";
import { create } from "zustand";
import { PASSSY_URL } from "@/lib/config";

export type SessionUser = {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
};

type AuthState = {
  loggedIn: boolean;
  loading: boolean;
  user: SessionUser | null;
  fetchSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  loggedIn: false,
  loading: true,
  user: null,

  fetchSession: async () => {
    set({ loading: true });

    try {
      const { data } = await axios.get<{
        loggedIn: boolean;
        user: SessionUser | null;
      }>(`${PASSSY_URL}/api/ext/session`, {
        withCredentials: true,
      });

      set({
        loggedIn: Boolean(data.loggedIn),
        user: data.user ?? null,
      });
    } catch {
      set({ loggedIn: false, user: null });
    } finally {
      set({ loading: false });
    }
  },
}));
