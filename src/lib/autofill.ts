import { browser } from "wxt/browser";

export type AutofillResult =
  | { ok: true; filledUsername: boolean; filledPassword: boolean }
  | { ok: false; reason: string };

/**
 * Injected into the active tab via `browser.scripting.executeScript`.
 * Must remain self-contained (no external imports or closures).
 */
function fillLoginFormInPage(
  identifier: string,
  password: string,
): AutofillResult {
  const isFillable = (el: HTMLInputElement | null): el is HTMLInputElement => {
    if (!el || el.disabled || el.readOnly) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    return el.getClientRects().length > 0;
  };

  const setNativeValue = (input: HTMLInputElement, value: string) => {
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
  };

  const passwordInputs = Array.from(
    document.querySelectorAll<HTMLInputElement>('input[type="password"]'),
  ).filter(isFillable);

  const passwordInput = passwordInputs[0] ?? null;

  const scope: ParentNode = passwordInput?.form ?? document;
  const candidateSelector = [
    'input[type="email"]',
    'input[type="text"]',
    "input:not([type])",
  ].join(", ");

  const allCandidates = Array.from(
    scope.querySelectorAll<HTMLInputElement>(candidateSelector),
  ).filter(isFillable);

  const isLikelyUsernameField = (input: HTMLInputElement) => {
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
  };

  let usernameInput: HTMLInputElement | null;

  if (passwordInput) {
    // Prefer the closest fillable text/email input appearing before the password field
    const preceding = allCandidates.filter((el) =>
      Boolean(
        el.compareDocumentPosition(passwordInput) &
        Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    );
    usernameInput =
      preceding.findLast(isLikelyUsernameField) ??
      preceding[preceding.length - 1] ??
      null;
  } else {
    // Two-step login flows (e.g. email/username first, password on next screen)
    usernameInput = allCandidates.find(isLikelyUsernameField) ?? null;
  }

  if (!usernameInput && !passwordInput) {
    return { ok: false, reason: "No login form detected on this page" };
  }

  let filledUsername = false;
  let filledPassword = false;

  if (usernameInput && identifier) {
    setNativeValue(usernameInput, identifier);
    filledUsername = true;
  }

  if (passwordInput && password) {
    setNativeValue(passwordInput, password);
    filledPassword = true;
  }

  if (!filledUsername && !filledPassword) {
    return { ok: false, reason: "Nothing to fill for this login" };
  }

  return { ok: true, filledUsername, filledPassword };
}

/**
 * Fills the active tab's login form with the given credentials using
 * on-demand `browser.scripting.executeScript`.
 */
export async function autofillActiveTab(
  identifier: string,
  password: string,
): Promise<AutofillResult> {
  try {
    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab?.id || !tab.url) {
      return { ok: false, reason: "No active tab available" };
    }

    const protocol = new URL(tab.url).protocol;
    if (protocol !== "http:" && protocol !== "https:") {
      return { ok: false, reason: "Cannot autofill on this browser page" };
    }

    const results = await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: fillLoginFormInPage,
      args: [identifier, password],
    });

    const outcome = results?.[0]?.result as AutofillResult | undefined;
    return outcome ?? { ok: false, reason: "Could not access page form" };
  } catch {
    return { ok: false, reason: "Autofill is blocked on this page" };
  }
}
