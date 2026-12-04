import { describe, expect, it, vi } from "vitest";

const { mockQuery } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
}));

vi.mock("wxt/browser", () => ({
  browser: {
    tabs: {
      query: mockQuery,
    },
  },
}));

import { getActiveTabHost, matchesHost } from "@/lib/tabs";

describe("matchesHost", () => {
  it("matches exact hostnames and strips www", () => {
    expect(matchesHost("github.com", "github.com")).toBe(true);
    expect(matchesHost("www.github.com", "github.com")).toBe(true);
    expect(matchesHost("https://www.github.com/login", "github.com")).toBe(
      true,
    );
  });

  it("matches subdomains and sibling subdomains", () => {
    expect(matchesHost("google.com", "accounts.google.com")).toBe(true);
    expect(matchesHost("accounts.google.com", "myaccount.google.com")).toBe(
      true,
    );
  });

  it("matches short site names against non-TLD domain labels", () => {
    expect(matchesHost("github", "github.com")).toBe(true);
    expect(matchesHost("vercel", "vercel.app")).toBe(true);
    expect(matchesHost("com", "github.com")).toBe(false);
  });

  it("returns false for unrelated hosts or empty/null activeHost", () => {
    expect(matchesHost("gitlab.com", "github.com")).toBe(false);
    expect(matchesHost("github.com", null)).toBe(false);
    expect(matchesHost("", "github.com")).toBe(false);
  });
});

describe("getActiveTabHost", () => {
  it("returns normalized hostname for http/https tabs", async () => {
    mockQuery.mockResolvedValueOnce([{ url: "https://www.github.com/login" }]);
    await expect(getActiveTabHost()).resolves.toBe("github.com");
  });

  it("returns null for non-http(s) URLs", async () => {
    mockQuery.mockResolvedValueOnce([{ url: "chrome://extensions" }]);
    await expect(getActiveTabHost()).resolves.toBeNull();
  });

  it("returns null when no active tab URL is present", async () => {
    mockQuery.mockResolvedValueOnce([{}]);
    await expect(getActiveTabHost()).resolves.toBeNull();
  });
});
