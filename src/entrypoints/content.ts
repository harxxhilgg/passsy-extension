import { browser } from "wxt/browser";
import type {
  AutofillMatch,
  CheckSaveResponse,
  MatchingLoginsResponse,
  PendingSavePrompt,
} from "@/entrypoints/background";
import { InlineAutofillDropdown } from "@/lib/inline-autofill-ui";
import { generateQuickPassword } from "@/lib/password";
import { SavePromptBanner } from "@/lib/save-prompt-ui";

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

function isAccountCreationPasswordField(input: HTMLInputElement): boolean {
  const ac = input.autocomplete.toLowerCase();
  if (ac === "new-password") return true;
  if (ac === "current-password") return false;

  const formPasswords = input.form?.querySelectorAll('input[type="password"]');
  if (formPasswords && formPasswords.length > 1) {
    return true;
  }

  const fieldHint = [
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute("aria-label") ?? "",
  ]
    .join(" ")
    .toLowerCase();
  if (
    /(new[-_ ]?pass|confirm|repeat|retype|create[-_ ]?pass|choose[-_ ]?pass|set[-_ ]?pass)/.test(
      fieldHint,
    )
  ) {
    return true;
  }

  const form = input.form;
  const submitText = form
    ? Array.from(
        form.querySelectorAll<HTMLElement>(
          'button[type="submit"], input[type="submit"], button:not([type])',
        ),
      )
        .map((el) => el.textContent || (el as HTMLInputElement).value || "")
        .join(" ")
    : "";

  const contextHint = [
    window.location.pathname,
    form?.getAttribute("action") ?? "",
    form?.id ?? "",
    form?.className ?? "",
    submitText,
  ]
    .join(" ")
    .toLowerCase();

  const isCreateContext =
    /(sign[-_ ]?up|register|create[-_ ]?account|join|onboard|reset[-_ ]?pass|change[-_ ]?pass|set[-_ ]?pass)/.test(
      contextHint,
    );
  const isLoginContext = /(sign[-_ ]?in|log[-_ ]?in|authenticate)/.test(
    contextHint,
  );

  if (isCreateContext && !isLoginContext) {
    return true;
  }

  return false;
}

export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  excludeMatches: ["*://*.youtube.com/*"],
  main(ctx) {
    let activeInput: HTMLInputElement | null = null;
    let requestToken = 0;
    const dismissedGeneratorInputs = new WeakSet<HTMLInputElement>();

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
      onGenerate: (password) => {
        if (!activeInput) return;
        dismissedGeneratorInputs.add(activeInput);
        const scope: ParentNode = activeInput.form ?? document;
        const passwordFields = Array.from(
          scope.querySelectorAll<HTMLInputElement>('input[type="password"]'),
        ).filter(isFillableInput);

        if (passwordFields.length > 0) {
          for (const field of passwordFields) {
            dismissedGeneratorInputs.add(field);
            setNativeValue(field, password);
          }
        } else if (activeInput.type === "password") {
          setNativeValue(activeInput, password);
        }
      },
      onOpenPasssy: () => {
        void browser.runtime.sendMessage({ type: "PASSSY_OPEN_PASSSY" });
      },
    });

    const saveBanner = new SavePromptBanner({
      onSave: async (prompt) => {
        try {
          return (await browser.runtime.sendMessage({
            type: "PASSSY_COMMIT_SAVE",
            prompt,
          })) as { ok: boolean; error?: string };
        } catch {
          return { ok: false, error: "Extension unavailable" };
        }
      },
      onDismiss: () => {
        void browser.runtime.sendMessage({
          type: "PASSSY_DISMISS_PENDING_SAVE",
        });
      },
    });

    const checkPendingSaveOnLoad = async () => {
      const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
      if (!host) return;
      try {
        const pending = (await browser.runtime.sendMessage({
          type: "PASSSY_GET_PENDING_SAVE",
          host,
        })) as PendingSavePrompt | null;
        if (
          pending &&
          (pending.action === "save" || pending.action === "update")
        ) {
          saveBanner.show(pending);
        }
      } catch {
        // Ignore background errors
      }
    };

    void checkPendingSaveOnLoad();

    const openForInput = async (input: HTMLInputElement) => {
      activeInput = input;
      const currentToken = ++requestToken;
      const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
      if (!host) return;

      ui.showLoading(input);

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
          ui.showEmpty(input, host);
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

    const onInput = (e: Event) => {
      if (!isFillableInput(e.target) || e.target.type !== "password") {
        return;
      }
      const input = e.target;
      if (input.value.trim().length === 0) {
        dismissedGeneratorInputs.delete(input);
        if (ui.isShowingGenerator()) {
          ui.close();
        }
        return;
      }

      if (dismissedGeneratorInputs.has(input) || ui.isOpen()) {
        return;
      }

      activeInput = input;
      if (isAccountCreationPasswordField(input)) {
        ui.showGenerator(input, generateQuickPassword(16));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (ui.containsTarget(e.target)) return;
      if (e.target === activeInput) return;
      if (ui.isShowingGenerator() && activeInput) {
        dismissedGeneratorInputs.add(activeInput);
      }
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
        if (ui.isShowingGenerator() && activeInput) {
          dismissedGeneratorInputs.add(activeInput);
        }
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

    const onSubmit = async (e: SubmitEvent) => {
      const form =
        e.target instanceof HTMLFormElement
          ? e.target
          : (activeInput?.form ?? null);
      const scope: ParentNode = form ?? document;

      const passwordInput = Array.from(
        scope.querySelectorAll<HTMLInputElement>('input[type="password"]'),
      ).find((el) => isFillableInput(el) && el.value.length > 0);

      if (!passwordInput) return;

      const candidates = Array.from(
        scope.querySelectorAll<HTMLInputElement>(
          'input[type="email"], input[type="text"], input:not([type])',
        ),
      ).filter((el) => isFillableInput(el) && el.value.trim().length > 0);

      const preceding = candidates.filter((el) =>
        Boolean(
          el.compareDocumentPosition(passwordInput) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      );
      const usernameInput =
        preceding.findLast(isLoginField) ??
        preceding[preceding.length - 1] ??
        candidates[0] ??
        null;

      const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
      if (!host) return;

      const identifier = usernameInput?.value.trim() ?? "";
      const password = passwordInput.value;

      try {
        const res = (await browser.runtime.sendMessage({
          type: "PASSSY_CHECK_SAVE_OR_UPDATE",
          host,
          identifier,
          password,
        })) as CheckSaveResponse | undefined;

        if (res && res.action !== "none") {
          saveBanner.show(res);
        }
      } catch {
        // Ignore background errors
      }
    };

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);

    ctx.onInvalidated(() => {
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
      ui.destroy();
      saveBanner.destroy();
    });
  },
});
