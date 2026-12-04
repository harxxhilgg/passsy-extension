import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockQuery, mockExecuteScript } = vi.hoisted(() => ({
  mockQuery: vi.fn(),
  mockExecuteScript: vi.fn(),
}));

vi.mock("wxt/browser", () => ({
  browser: {
    tabs: {
      query: mockQuery,
    },
    scripting: {
      executeScript: mockExecuteScript,
    },
  },
}));

import { autofillActiveTab } from "@/lib/autofill";

describe("autofillActiveTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns error when no active tab is available", async () => {
    mockQuery.mockResolvedValueOnce([]);
    await expect(autofillActiveTab("user", "pass")).resolves.toEqual({
      ok: false,
      reason: "No active tab available",
    });
  });

  it("blocks autofill on non-http(s) pages", async () => {
    mockQuery.mockResolvedValueOnce([{ id: 1, url: "chrome://extensions" }]);
    await expect(autofillActiveTab("user", "pass")).resolves.toEqual({
      ok: false,
      reason: "Cannot autofill on this browser page",
    });
    expect(mockExecuteScript).not.toHaveBeenCalled();
  });

  it("executes script on http(s) tabs and returns outcome", async () => {
    mockQuery.mockResolvedValueOnce([
      { id: 42, url: "https://github.com/login" },
    ]);
    mockExecuteScript.mockResolvedValueOnce([
      { result: { ok: true, filledUsername: true, filledPassword: true } },
    ]);

    await expect(
      autofillActiveTab("harshil@example.com", "secret"),
    ).resolves.toEqual({
      ok: true,
      filledUsername: true,
      filledPassword: true,
    });
    expect(mockExecuteScript).toHaveBeenCalledWith(
      expect.objectContaining({
        target: { tabId: 42 },
        args: ["harshil@example.com", "secret"],
      }),
    );
  });

  it("handles executeScript errors gracefully", async () => {
    mockQuery.mockResolvedValueOnce([
      { id: 42, url: "https://github.com/login" },
    ]);
    mockExecuteScript.mockRejectedValueOnce(new Error("blocked"));

    await expect(autofillActiveTab("user", "pass")).resolves.toEqual({
      ok: false,
      reason: "Autofill is blocked on this page",
    });
  });
});
