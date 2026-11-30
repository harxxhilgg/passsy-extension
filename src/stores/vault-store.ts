import axios from "axios";
import { create } from "zustand";
import { PASSSY_URL } from "@/lib/config";
import {
  getSessionCache,
  removeSessionCache,
  setSessionCache,
} from "@/lib/session-cache";
import {
  AUTH_CACHE_KEY,
  useAuthStore,
  VAULT_CACHE_KEY,
} from "@/stores/auth-store";

export type VaultRecord = {
  id: string;
  site: string;
  email: string;
  username?: string;
  password: string;
  isPinned?: boolean;
  createdAt: string;
  updatedAt: string;
};

type VaultState = {
  records: VaultRecord[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  fetchRecords: (force?: boolean) => Promise<void>;
  clearRecords: () => void;
};

export const useVaultStore = create<VaultState>((set) => ({
  records: [],
  loading: false,
  error: null,
  searchQuery: "",

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  fetchRecords: async (force = false) => {
    const cached = await getSessionCache<VaultRecord[]>(VAULT_CACHE_KEY);
    if (cached && Array.isArray(cached.data)) {
      set({ records: cached.data, loading: false, error: null });
      if (!force && cached.isFresh) {
        return;
      }
    } else {
      set({ loading: true, error: null });
    }

    try {
      const { data } = await axios.get<{ records: VaultRecord[] }>(
        `${PASSSY_URL}/api/ext/passwords`,
        { withCredentials: true },
      );
      const records = data.records ?? [];
      set({ records, error: null });
      await setSessionCache(VAULT_CACHE_KEY, records);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        await removeSessionCache(AUTH_CACHE_KEY);
        await removeSessionCache(VAULT_CACHE_KEY);
        useAuthStore.setState({ loggedIn: false, user: null });
        set({ records: [], error: null });
        return;
      }

      if (!cached || !Array.isArray(cached.data)) {
        set({ error: "Failed to load vault." });
      }
    } finally {
      set({ loading: false });
    }
  },

  clearRecords: () => {
    void removeSessionCache(VAULT_CACHE_KEY);
    set({ records: [], error: null, searchQuery: "" });
  },
}));
