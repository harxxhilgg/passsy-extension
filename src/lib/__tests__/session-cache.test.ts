import { beforeEach, describe, expect, it, vi } from "vitest";

const { store, mockGet, mockSet, mockRemove } = vi.hoisted(() => {
  const map = new Map<string, unknown>();
  return {
    store: map,
    mockGet: vi.fn(async (key: string) => ({ [key]: map.get(key) })),
    mockSet: vi.fn(async (obj: Record<string, unknown>) => {
      for (const [k, v] of Object.entries(obj)) map.set(k, v);
    }),
    mockRemove: vi.fn(async (key: string) => {
      map.delete(key);
    }),
  };
});

vi.mock("wxt/browser", () => ({
  browser: {
    storage: {
      session: {
        get: mockGet,
        set: mockSet,
        remove: mockRemove,
      },
    },
  },
}));

import {
  getSessionCache,
  removeSessionCache,
  setSessionCache,
} from "@/lib/session-cache";

describe("session-cache", () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it("returns null when key is missing", async () => {
    await expect(getSessionCache("missing")).resolves.toBeNull();
  });

  it("stores and retrieves a fresh cache entry", async () => {
    await setSessionCache("vault", [{ id: "1" }]);
    const cached = await getSessionCache<{ id: string }[]>("vault", 60_000);
    expect(cached).toEqual({ data: [{ id: "1" }], isFresh: true });
  });

  it("marks expired entries as not fresh", async () => {
    store.set("vault", {
      data: ["old"],
      cachedAt: Date.now() - 120_000,
    });
    const cached = await getSessionCache<string[]>("vault", 60_000);
    expect(cached).toEqual({ data: ["old"], isFresh: false });
  });

  it("removes cached entries", async () => {
    await setSessionCache("vault", [1, 2]);
    await removeSessionCache("vault");
    await expect(getSessionCache("vault")).resolves.toBeNull();
  });
});
