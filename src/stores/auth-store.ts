import axios from "axios";
import { create } from "zustand";
import { PASSSY_URL } from "@/lib/config";
import {
  getSessionCache,
  removeSessionCache,
  setSessionCache,
} from "@/lib/session-cache";

export const AUTH_CACHE_KEY = "passsy_auth";
export const VAULT_CACHE_KEY = "passsy_vault";

export type SessionUser = {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
};

type CachedAuth = {
  loggedIn: boolean;
  user: SessionUser;
};

type AuthState = {
  loggedIn: boolean;
  loading: boolean;
  user: SessionUser | null;
  fetchSession: (force?: boolean) => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  loggedIn: false,
  loading: true,
  user: null,

  fetchSession: async (force = false) => {
    const cached = await getSessionCache<CachedAuth>(AUTH_CACHE_KEY);
    if (cached?.data.loggedIn && cached.data.user) {
      set({ loggedIn: true, user: cached.data.user, loading: false });
      if (!force && cached.isFresh) {
        return;
      }
    } else {
      set({ loading: true });
    }

    try {
      const { data } = await axios.get<{
        loggedIn: boolean;
        user: SessionUser | null;
      }>(`${PASSSY_URL}/api/ext/session`, {
        withCredentials: true,
      });

      if (data.loggedIn && data.user) {
        set({ loggedIn: true, user: data.user });
        await setSessionCache<CachedAuth>(AUTH_CACHE_KEY, {
          loggedIn: true,
          user: data.user,
        });
      } else {
        set({ loggedIn: false, user: null });
        await removeSessionCache(AUTH_CACHE_KEY);
        await removeSessionCache(VAULT_CACHE_KEY);
      }
    } catch {
      if (!cached?.data.loggedIn) {
        set({ loggedIn: false, user: null });
      }
    } finally {
      set({ loading: false });
    }
  },
}));
