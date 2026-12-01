import { browser } from "wxt/browser";
import type {
  AutofillMatch,
  MatchingLoginsResponse,
} from "@/entrypoints/background";
import { InlineAutofillDropdown } from "@/lib/inline-autofill-ui";

function isFillableInput(el: EventTarget | null): el is HTMLInputElement {
  if (!(el instanceof HTMLInputElement)) return false;
  if (el.disabled || el.readOnly) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  return el.getClientRects().length > 0;
}

function isLoginField(input: HTMLInputElement): boolean {
  if (input.type === "password") return true;

  const isTextLike =
    input.type === "email" ||
    input.type === "text" ||
    !input.getAttribute("type");
  if (!isTextLike) return false;

  if (input.form?.querySelector('input[type="password"]')) {
    return true;
  }

  const hint = [
    input.type,
    input.name,
    input.id,
    input.autocomplete,
    input.placeholder,
  ]
    .join(" ")
    .toLowerCase();

  return (
    input.type === "email" ||
    /(user|email|login|account|identifier|handle)/.test(hint)
  );
}

function setNativeValue(input: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  );
  if (descriptor?.set) {
    descriptor.set.call(input, value);
  } else {
    input.value = value;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function fillAroundInput(anchor: HTMLInputElement, match: AutofillMatch): void {
  const identifier = match.username?.trim() || match.email;
  const scope: ParentNode = anchor.form ?? document;

  const visiblePasswords = Array.from(
    scope.querySelectorAll<HTMLInputElement>('input[type="password"]'),
  ).filter(isFillableInput);

  const passwordInput =
    anchor.type === "password" ? anchor : (visiblePasswords[0] ?? null);

  let usernameInput: HTMLInputElement | null;
  if (anchor.type !== "password") {
    usernameInput = anchor;
  } else {
    const candidates = Array.from(
      scope.querySelectorAll<HTMLInputElement>(
        'input[type="email"], input[type="text"], input:not([type])',
      ),
    ).filter(isFillableInput);

    const preceding = candidates.filter((el) =>
      Boolean(
        el.compareDocumentPosition(anchor) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    );
    usernameInput =
      preceding.findLast(isLoginField) ??
      preceding[preceding.length - 1] ??
      null;
  }

  if (usernameInput && identifier) {
    setNativeValue(usernameInput, identifier);
  }
  if (passwordInput && match.password) {
    setNativeValue(passwordInput, match.password);
  }
}

export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  excludeMatches: ["*://*.youtube.com/*"],
  main(ctx) {
    let activeInput: HTMLInputElement | null = null;
    let requestToken = 0;

    const ui = new InlineAutofillDropdown({
      onIconClick: () => {
        if (ui.isOpen()) {
          ui.close();
          return;
        }
        if (activeInput) {
          activeInput.blur();
          void openForInput(activeInput);
        }
      },
      onSelect: (match) => {
        if (activeInput) {
          fillAroundInput(activeInput, match);
        }
      },
      onOpenPasssy: () => {
        void browser.runtime.sendMessage({ type: "PASSSY_OPEN_PASSSY" });
      },
    });

    const openForInput = async (input: HTMLInputElement) => {
      activeInput = input;
      const currentToken = ++requestToken;
      const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
      if (!host) return;

      try {
        const response = (await browser.runtime.sendMessage({
          type: "PASSSY_GET_MATCHING_LOGINS",
          host,
        })) as MatchingLoginsResponse | undefined;

        if (currentToken !== requestToken || activeInput !== input) return;
        if (!response) return;

        if (!response.authenticated) {
          if (
            input.type === "password" ||
            input.form?.querySelector('input[type="password"]')
          ) {
            ui.showSignedOut(input);
          }
          return;
        }

        if (response.matches.length > 0) {
          ui.showMatches(input, response.matches);
        } else {
          ui.close();
        }
      } catch {
        // Extension context invalidated or background unavailable
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      if (!isFillableInput(e.target) || !isLoginField(e.target)) {
        ui.hideIcon();
        ui.close();
        return;
      }
      if (activeInput !== e.target) {
        ui.close();
      }
      activeInput = e.target;
      ui.showIcon(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (ui.containsTarget(e.target)) return;
      if (e.target === activeInput) return;
      ui.close();
      if (!isFillableInput(e.target) || !isLoginField(e.target)) {
        ui.hideIcon();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!ui.isOpen()) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        ui.moveSelection(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        ui.moveSelection(-1);
      } else if (e.key === "Enter") {
        if (ui.confirmSelection()) {
          e.preventDefault();
        }
      } else if (e.key === "Escape") {
        ui.close();
      }
    };

    const onReposition = () => {
      if (!activeInput) return;
      ui.positionIcon(activeInput);
      if (ui.isOpen()) {
        ui.positionUnder(activeInput);
      }
    };

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);

    ctx.onInvalidated(() => {
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
      ui.destroy();
    });
  },
});
