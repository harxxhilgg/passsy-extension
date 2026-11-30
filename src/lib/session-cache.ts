import { browser } from "wxt/browser";

export const CACHE_TTL_MS = 60_000;

type CacheEntry<T> = {
  data: T;
  cachedAt: number;
};

function getSessionStorage() {
  return browser.storage?.session;
}

export async function getSessionCache<T>(
  key: string,
  ttlMs = CACHE_TTL_MS,
): Promise<{ data: T; isFresh: boolean } | null> {
  try {
    const storage = getSessionStorage();
    if (!storage) return null;
    const result = await storage.get(key);
    const entry = result[key] as CacheEntry<T> | undefined;
    if (!entry || typeof entry.cachedAt !== "number") return null;

    return {
      data: entry.data,
      isFresh: Date.now() - entry.cachedAt < ttlMs,
    };
  } catch {
    return null;
  }
}

export async function setSessionCache<T>(key: string, data: T): Promise<void> {
  try {
    const storage = getSessionStorage();
    if (!storage) return;
    await storage.set({
      [key]: { data, cachedAt: Date.now() } satisfies CacheEntry<T>,
    });
  } catch {
    // Ignore storage quota/availability errors
  }
}

export async function removeSessionCache(key: string): Promise<void> {
  try {
    const storage = getSessionStorage();
    if (!storage) return;
    await storage.remove(key);
  } catch {
    // Ignore storage errors
  }
}
