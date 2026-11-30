import axios from "axios";
import { create } from "zustand";
import { PASSSY_URL } from "@/lib/config";
import { useAuthStore } from "@/stores/auth-store";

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
  fetchRecords: () => Promise<void>;
  clearRecords: () => void;
};

export const useVaultStore = create<VaultState>((set) => ({
  records: [],
  loading: false,
  error: null,
  searchQuery: "",

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  fetchRecords: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.get<{ records: VaultRecord[] }>(
        `${PASSSY_URL}/api/ext/passwords`,
        { withCredentials: true },
      );
      set({ records: data.records ?? [] });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        useAuthStore.setState({ loggedIn: false, user: null });
        set({ records: [], error: null });
        return;
      }
      set({ error: "Failed to load vault." });
    } finally {
      set({ loading: false });
    }
  },

  clearRecords: () => set({ records: [], error: null, searchQuery: "" }),
}));
