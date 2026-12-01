import { browser } from "wxt/browser";
import { PASSSY_URL } from "@/lib/config";
import {
  getSessionCache,
  removeSessionCache,
  setSessionCache,
} from "@/lib/session-cache";
import { matchesHost } from "@/lib/tabs";
import { AUTH_CACHE_KEY, VAULT_CACHE_KEY } from "@/stores/auth-store";
import type { VaultRecord } from "@/stores/vault-store";

export type AutofillMatch = {
  id: string;
  site: string;
  email: string;
  username?: string;
  password: string;
};

export type MatchingLoginsResponse = {
  authenticated: boolean;
  matches: AutofillMatch[];
};

async function getMatchingLoginsForHost(
  host: string,
): Promise<MatchingLoginsResponse> {
  const cached = await getSessionCache<VaultRecord[]>(VAULT_CACHE_KEY);
  let records: VaultRecord[] | null = null;

  if (cached && Array.isArray(cached.data) && cached.isFresh) {
    records = cached.data;
  } else {
    try {
      const res = await fetch(`${PASSSY_URL}/api/ext/passwords`, {
        credentials: "include",
      });

      if (res.status === 401) {
        await removeSessionCache(AUTH_CACHE_KEY);
        await removeSessionCache(VAULT_CACHE_KEY);
        return { authenticated: false, matches: [] };
      }

      if (res.ok) {
        const data = (await res.json()) as { records?: VaultRecord[] };
        records = data.records ?? [];
        await setSessionCache(VAULT_CACHE_KEY, records);
      }
    } catch {
      if (cached && Array.isArray(cached.data)) {
        records = cached.data;
      }
    }
  }

  if (!records) {
    return { authenticated: false, matches: [] };
  }

  const matches = records
    .filter((record) => matchesHost(record.site, host))
    .map(({ id, site, email, username, password }) => ({
      id,
      site,
      email,
      username,
      password,
    }));

  return { authenticated: true, matches };
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "PASSSY_GET_MATCHING_LOGINS") {
      const host = typeof message.host === "string" ? message.host : "";
      void getMatchingLoginsForHost(host).then(sendResponse);
      return true;
    }

    if (message?.type === "PASSSY_OPEN_PASSSY") {
      void browser.tabs.create({ url: PASSSY_URL });
      return false;
    }

    return false;
  });
});
