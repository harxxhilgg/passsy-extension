// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("wxt/browser", () => ({
  browser: {
    runtime: {
      getURL: vi.fn((p: string) => `chrome-extension://test${p}`),
    },
  },
}));

import { InlineAutofillDropdown } from "@/lib/inline-autofill-ui";

function createAnchor(): HTMLInputElement {
  const input = document.createElement("input");
  input.getBoundingClientRect = () =>
    ({
      top: 100,
      left: 50,
      right: 350,
      bottom: 140,
      width: 300,
      height: 40,
      x: 50,
      y: 100,
      toJSON: () => ({}),
    }) as DOMRect;
  document.body.appendChild(input);
  return input;
}

describe("InlineAutofillDropdown", () => {
  let ui: InlineAutofillDropdown;
  const onIconClick = vi.fn();
  const onSelect = vi.fn();
  const onGenerate = vi.fn();
  const onOpenPasssy = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    document.body.innerHTML = "";
    ui = new InlineAutofillDropdown({
      onIconClick,
      onSelect,
      onGenerate,
      onOpenPasssy,
    });
  });

  afterEach(() => {
    ui.destroy();
    vi.useRealTimers();
  });

  it("shows and hides the inline icon button", () => {
    const anchor = createAnchor();
    ui.showIcon(anchor);
    const host = document.getElementById("passsy-inline-autofill-host")!;
    const btn =
      host.shadowRoot!.querySelector<HTMLButtonElement>(".inline-btn")!;
    expect(btn.style.display).toBe("flex");

    btn.click();
    expect(onIconClick).toHaveBeenCalledTimes(1);

    ui.hideIcon();
    expect(btn.style.display).toBe("none");
  });

  it("shows 1-row shimmer skeleton on showLoading", () => {
    const anchor = createAnchor();
    ui.showLoading(anchor);
    const host = document.getElementById("passsy-inline-autofill-host")!;
    expect(ui.isOpen()).toBe(true);
    expect(host.shadowRoot!.querySelector(".skeleton-box")).not.toBeNull();
  });

  it("renders matches and triggers onSelect with keyboard navigation", () => {
    const anchor = createAnchor();
    const matches = [
      {
        id: "1",
        site: "github.com",
        email: "a@example.com",
        password: "p1",
      },
      {
        id: "2",
        site: "github.com",
        email: "b@example.com",
        password: "p2",
      },
    ];
    ui.showMatches(anchor, matches);
    expect(ui.isOpen()).toBe(true);

    ui.moveSelection(1);
    expect(ui.confirmSelection()).toBe(true);
    vi.advanceTimersByTime(120);
    expect(onSelect).toHaveBeenCalledWith(matches[1]);
  });

  it("renders generator view and triggers onGenerate", () => {
    const anchor = createAnchor();
    ui.showGenerator(anchor, "StrongPass123!");
    expect(ui.isShowingGenerator()).toBe(true);
    expect(ui.confirmSelection()).toBe(true);
    vi.advanceTimersByTime(120);
    expect(onGenerate).toHaveBeenCalledWith("StrongPass123!");
  });

  it("renders empty state and signed-out state", () => {
    const anchor = createAnchor();
    ui.showEmpty(anchor, "github.com");
    const host = document.getElementById("passsy-inline-autofill-host")!;
    expect(host.shadowRoot!.textContent).toContain(
      "No passwords saved for github.com",
    );

    ui.showSignedOut(anchor);
    expect(host.shadowRoot!.textContent).toContain("Sign in to Passsy");
  });
});
