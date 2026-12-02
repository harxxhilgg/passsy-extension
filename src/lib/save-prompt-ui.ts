import { browser } from "wxt/browser";
import type { PendingSavePrompt } from "@/entrypoints/background";

const SAVE_HOST_ID = "passsy-save-prompt-host";

const STYLES = `
  :host {
    all: initial;
    position: fixed;
    top: 0;
    right: 0;
    z-index: 2147483647;
    pointer-events: none;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .banner {
    position: fixed;
    top: 16px;
    right: 16px;
    width: 300px;
    background: #1f1d1a;
    color: #ede8df;
    border: 1px solid #47413a;
    border-radius: 12px;
    box-shadow:
      0 18px 40px rgba(0, 0, 0, 0.48),
      0 4px 12px rgba(0, 0, 0, 0.25);
    padding: 14px;
    pointer-events: auto;
    opacity: 0;
    transform: translateY(-8px) scale(0.97);
    transition:
      opacity 180ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 190ms cubic-bezier(0.16, 1, 0.3, 1);
    display: none;
  }

  .banner.open {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .logo {
    width: 22px;
    height: 22px;
    border-radius: 6px;
    background: rgba(217, 119, 87, 0.14);
    border: 1px solid rgba(217, 119, 87, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .logo img {
    width: 14px;
    height: 14px;
    object-fit: contain;
    display: block;
  }

  .title {
    font-size: 13px;
    font-weight: 600;
    color: #ede8df;
  }

  .sub {
    font-size: 12px;
    color: #a39c91;
    margin-bottom: 12px;
    line-height: 1.45;
  }

  .sub code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: #ede8df;
    background: rgba(255, 255, 255, 0.06);
    padding: 1px 5px;
    border-radius: 4px;
    word-break: break-all;
  }

  .error {
    font-size: 11.5px;
    color: #f87171;
    margin-bottom: 8px;
    display: none;
  }

  .error.show {
    display: block;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .btn {
    padding: 7px 12px;
    min-height: 30px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: 1px solid #47413a;
    background: transparent;
    color: #a39c91;
    transform: scale(1);
    transition:
      background-color 140ms ease,
      color 140ms ease,
      transform 95ms cubic-bezier(0.2, 0, 0, 1);
  }

  @keyframes spSpin {
    to {
      transform: rotate(360deg);
    }
  }

  .spinner {
    width: 14px;
    height: 14px;
    animation: spSpin 0.75s linear infinite;
    display: block;
  }

  .btn:hover {
    background: #292622;
    color: #ede8df;
  }

  .btn:active {
    transform: scale(0.95);
  }

  .btn.primary {
    background: #d97757;
    border-color: #d97757;
    color: #fff;
  }

  .btn.primary:hover {
    background: #c86748;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: default;
  }

  .toast {
    position: fixed;
    top: 16px;
    right: 16px;
    padding: 9px 14px;
    border-radius: 9px;
    background: #17271c;
    border: 1px solid rgba(74, 222, 128, 0.35);
    color: #4ade80;
    font-size: 12.5px;
    font-weight: 600;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.4);
    pointer-events: auto;
    display: none;
  }

  .toast.open {
    display: block;
  }
`;

const SPINNER_SVG = `<svg class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

export type SavePromptCallbacks = {
  onSave: (
    prompt: PendingSavePrompt,
  ) => Promise<{ ok: boolean; error?: string }>;
  onDismiss: () => void;
};

export class SavePromptBanner {
  private host: HTMLDivElement;
  private shadow: ShadowRoot;
  private banner: HTMLDivElement;
  private toast: HTMLDivElement;
  private titleEl: HTMLDivElement;
  private subEl: HTMLDivElement;
  private errorEl: HTMLDivElement;
  private dismissBtn: HTMLButtonElement;
  private confirmBtn: HTMLButtonElement;
  private currentPrompt: PendingSavePrompt | null = null;
  private callbacks: SavePromptCallbacks;

  constructor(callbacks: SavePromptCallbacks) {
    this.callbacks = callbacks;

    const existing = document.getElementById(SAVE_HOST_ID);
    if (existing) existing.remove();

    this.host = document.createElement("div");
    this.host.id = SAVE_HOST_ID;
    this.shadow = this.host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = STYLES;

    this.banner = document.createElement("div");
    this.banner.className = "banner";

    const head = document.createElement("div");
    head.className = "head";

    const logo = document.createElement("div");
    logo.className = "logo";
    const img = document.createElement("img");
    img.src = browser.runtime.getURL("/icon/32.png");
    img.alt = "Passsy";
    logo.appendChild(img);

    this.titleEl = document.createElement("div");
    this.titleEl.className = "title";
    head.append(logo, this.titleEl);

    this.subEl = document.createElement("div");
    this.subEl.className = "sub";

    this.errorEl = document.createElement("div");
    this.errorEl.className = "error";

    const actions = document.createElement("div");
    actions.className = "actions";

    this.dismissBtn = document.createElement("button");
    this.dismissBtn.type = "button";
    this.dismissBtn.className = "btn";
    this.dismissBtn.textContent = "Not now";
    this.dismissBtn.addEventListener("click", () => {
      this.close();
      this.callbacks.onDismiss();
    });

    this.confirmBtn = document.createElement("button");
    this.confirmBtn.type = "button";
    this.confirmBtn.className = "btn primary";
    this.confirmBtn.addEventListener("click", () => {
      void this.handleConfirm();
    });

    actions.append(this.dismissBtn, this.confirmBtn);
    this.banner.append(head, this.subEl, this.errorEl, actions);

    this.toast = document.createElement("div");
    this.toast.className = "toast";

    this.shadow.append(style, this.banner, this.toast);
    document.documentElement.appendChild(this.host);
  }

  show(prompt: PendingSavePrompt): void {
    this.currentPrompt = prompt;
    this.errorEl.classList.remove("show");
    this.errorEl.textContent = "";
    this.confirmBtn.disabled = false;
    this.dismissBtn.disabled = false;

    const isUpdate = prompt.action === "update";
    this.titleEl.textContent = isUpdate
      ? `Update password for ${prompt.site}?`
      : `Save password for ${prompt.site}?`;

    this.subEl.textContent = "";
    const prefix = document.createTextNode(
      isUpdate ? "Password changed for " : "Save login for ",
    );
    const code = document.createElement("code");
    code.textContent = prompt.identifier || prompt.site;
    const suffix = document.createTextNode(
      isUpdate ? ". Update it in Passsy?" : " to your Passsy vault.",
    );
    this.subEl.append(prefix, code, suffix);

    this.confirmBtn.textContent = isUpdate ? "Update" : "Save";
    this.toast.classList.remove("open");
    this.banner.style.display = "block";
    void this.banner.offsetWidth;
    this.banner.classList.add("open");
  }

  close(): void {
    this.banner.classList.remove("open");
    window.setTimeout(() => {
      if (!this.banner.classList.contains("open")) {
        this.banner.style.display = "none";
      }
    }, 180);
  }

  destroy(): void {
    this.host.remove();
  }

  private async handleConfirm(): Promise<void> {
    if (!this.currentPrompt) return;
    const prompt = this.currentPrompt;
    this.confirmBtn.disabled = true;
    this.dismissBtn.disabled = true;
    this.confirmBtn.innerHTML = SPINNER_SVG;

    const result = await this.callbacks.onSave(prompt);
    if (result.ok) {
      this.close();
      this.toast.textContent =
        prompt.action === "update"
          ? "Updated in Passsy vault"
          : "Saved to Passsy vault";
      this.toast.classList.add("open");
      window.setTimeout(() => {
        this.toast.classList.remove("open");
      }, 2400);
    } else {
      this.confirmBtn.disabled = false;
      this.dismissBtn.disabled = false;
      this.confirmBtn.textContent =
        prompt.action === "update" ? "Update" : "Save";
      this.errorEl.textContent = result.error || "Failed to save credentials";
      this.errorEl.classList.add("show");
    }
  }
}
