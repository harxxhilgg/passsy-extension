// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("wxt/browser", () => ({
  browser: {
    runtime: {
      getURL: vi.fn((p: string) => `chrome-extension://test${p}`),
    },
  },
}));

import { SavePromptBanner } from "@/lib/save-prompt-ui";

describe("SavePromptBanner", () => {
  let banner: SavePromptBanner;
  const onSave = vi.fn();
  const onDismiss = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    document.body.innerHTML = "";
    banner = new SavePromptBanner({ onSave, onDismiss });
  });

  afterEach(() => {
    banner.destroy();
    vi.useRealTimers();
  });

  it("displays Save prompt and shows confirmation toast on success", async () => {
    onSave.mockResolvedValueOnce({ ok: true });
    banner.show({
      action: "save",
      host: "github.com",
      site: "github.com",
      identifier: "harshil@example.com",
      password: "secret",
    });

    const host = document.getElementById("passsy-save-prompt-host")!;
    const root = host.shadowRoot!;
    expect(root.querySelector(".title")!.textContent).toBe(
      "Save password for github.com?",
    );

    const confirmBtn = root.querySelector<HTMLButtonElement>(".btn.primary")!;
    confirmBtn.click();
    await vi.runAllTimersAsync();

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(root.querySelector(".toast")!.textContent).toBe(
      "Saved to Passsy vault",
    );
  });

  it("displays Update prompt and error message when save fails", async () => {
    onSave.mockResolvedValueOnce({ ok: false, error: "Server returned 500" });
    banner.show({
      action: "update",
      recordId: "rec-1",
      host: "github.com",
      site: "github.com",
      identifier: "harshil@example.com",
      password: "new-secret",
    });

    const host = document.getElementById("passsy-save-prompt-host")!;
    const root = host.shadowRoot!;
    expect(root.querySelector(".title")!.textContent).toBe(
      "Update password for github.com?",
    );

    const confirmBtn = root.querySelector<HTMLButtonElement>(".btn.primary")!;
    confirmBtn.click();
    await Promise.resolve();
    await Promise.resolve();

    expect(root.querySelector(".error")!.textContent).toBe(
      "Server returned 500",
    );
    expect(confirmBtn.textContent).toBe("Update");
  });

  it("calls onDismiss when clicking Not now", () => {
    banner.show({
      action: "save",
      host: "github.com",
      site: "github.com",
      identifier: "harshil@example.com",
      password: "secret",
    });
    const host = document.getElementById("passsy-save-prompt-host")!;
    const dismissBtn =
      host.shadowRoot!.querySelector<HTMLButtonElement>(".btn:not(.primary)")!;
    dismissBtn.click();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
