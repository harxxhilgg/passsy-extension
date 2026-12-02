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

export type PendingSavePrompt = {
  action: "save" | "update";
  recordId?: string;
  host: string;
  site: string;
  identifier: string;
  password: string;
};

export type CheckSaveResponse = { action: "none" } | PendingSavePrompt;

const PENDING_SAVE_KEY = "passsy_pending_save";
const PENDING_SAVE_TTL_MS = 120_000;

async function fetchVaultRecords(): Promise<VaultRecord[] | null> {
  const cached = await getSessionCache<VaultRecord[]>(VAULT_CACHE_KEY);

  if (cached && Array.isArray(cached.data) && cached.isFresh) {
    return cached.data;
  }

  try {
    const res = await fetch(`${PASSSY_URL}/api/ext/passwords`, {
      credentials: "include",
    });

    if (res.status === 401) {
      await removeSessionCache(AUTH_CACHE_KEY);
      await removeSessionCache(VAULT_CACHE_KEY);
      return null;
    }

    if (res.ok) {
      const data = (await res.json()) as { records?: VaultRecord[] };
      const records = data.records ?? [];
      await setSessionCache(VAULT_CACHE_KEY, records);
      return records;
    }
  } catch {
    if (cached && Array.isArray(cached.data)) {
      return cached.data;
    }
  }

  return null;
}

async function getMatchingLoginsForHost(
  host: string,
): Promise<MatchingLoginsResponse> {
  const records = await fetchVaultRecords();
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

async function checkSaveOrUpdate(
  host: string,
  identifier: string,
  password: string,
): Promise<CheckSaveResponse> {
  if (!host || !password) return { action: "none" };

  const records = await fetchVaultRecords();
  if (!records) return { action: "none" };

  const normalizedId = identifier.trim().toLowerCase();
  const hostMatches = records.filter((r) => matchesHost(r.site, host));

  const existing = hostMatches.find((r) => {
    const emailMatch = r.email.trim().toLowerCase() === normalizedId;
    const userMatch =
      Boolean(r.username?.trim()) &&
      r.username!.trim().toLowerCase() === normalizedId;
    return normalizedId ? emailMatch || userMatch : false;
  });

  if (existing) {
    if (existing.password === password) {
      return { action: "none" };
    }
    const prompt: PendingSavePrompt = {
      action: "update",
      recordId: existing.id,
      host,
      site: existing.site,
      identifier: identifier.trim(),
      password,
    };
    await setSessionCache(PENDING_SAVE_KEY, prompt);
    return prompt;
  }

  const prompt: PendingSavePrompt = {
    action: "save",
    host,
    site: host,
    identifier: identifier.trim(),
    password,
  };
  await setSessionCache(PENDING_SAVE_KEY, prompt);
  return prompt;
}

async function getPendingSaveForHost(
  host: string,
): Promise<PendingSavePrompt | null> {
  if (!host) return null;
  const cached = await getSessionCache<PendingSavePrompt>(
    PENDING_SAVE_KEY,
    PENDING_SAVE_TTL_MS,
  );
  if (!cached || !cached.isFresh) {
    await removeSessionCache(PENDING_SAVE_KEY);
    return null;
  }
  const prompt = cached.data;
  if (prompt.host === host || matchesHost(prompt.site, host)) {
    return prompt;
  }
  return null;
}

async function commitSaveOrUpdate(
  prompt: PendingSavePrompt,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const isEmail = prompt.identifier.includes("@");
    const method = prompt.action === "update" ? "PATCH" : "POST";
    const res = await fetch(`${PASSSY_URL}/api/ext/passwords`, {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: prompt.recordId,
        site: prompt.site,
        email: isEmail ? prompt.identifier : "",
        username: isEmail ? undefined : prompt.identifier,
        password: prompt.password,
      }),
    });

    if (!res.ok) {
      return { ok: false, error: `Server returned ${res.status}` };
    }

    await removeSessionCache(PENDING_SAVE_KEY);
    await removeSessionCache(VAULT_CACHE_KEY);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reach Passsy server" };
  }
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "PASSSY_GET_MATCHING_LOGINS") {
      const host = typeof message.host === "string" ? message.host : "";
      void getMatchingLoginsForHost(host).then(sendResponse);
      return true;
    }

    if (message?.type === "PASSSY_CHECK_SAVE_OR_UPDATE") {
      const host = typeof message.host === "string" ? message.host : "";
      const identifier =
        typeof message.identifier === "string" ? message.identifier : "";
      const password =
        typeof message.password === "string" ? message.password : "";
      void checkSaveOrUpdate(host, identifier, password).then(sendResponse);
      return true;
    }

    if (message?.type === "PASSSY_GET_PENDING_SAVE") {
      const host = typeof message.host === "string" ? message.host : "";
      void getPendingSaveForHost(host).then(sendResponse);
      return true;
    }

    if (message?.type === "PASSSY_DISMISS_PENDING_SAVE") {
      void removeSessionCache(PENDING_SAVE_KEY);
      return false;
    }

    if (message?.type === "PASSSY_COMMIT_SAVE") {
      const prompt = message.prompt as PendingSavePrompt | undefined;
      if (!prompt) {
        sendResponse({ ok: false, error: "Missing credentials" });
        return false;
      }
      void commitSaveOrUpdate(prompt).then(sendResponse);
      return true;
    }

    if (message?.type === "PASSSY_OPEN_PASSSY") {
      void browser.tabs.create({ url: PASSSY_URL });
      return false;
    }

    return false;
  });
});
