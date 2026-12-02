import { browser } from "wxt/browser";
import type { AutofillMatch } from "@/entrypoints/background";

const HOST_ID = "passsy-inline-autofill-host";

function createLogoImg(size: number): HTMLImageElement {
  const img = document.createElement("img");
  img.src = browser.runtime.getURL("/icon/32.png");
  img.alt = "Passsy";
  img.width = size;
  img.height = size;
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.objectFit = "contain";
  img.style.borderRadius = "3px";
  img.style.pointerEvents = "none";
  img.style.display = "block";
  return img;
}

const STYLES = `
  :host {
    all: initial;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 2147483647;
    pointer-events: none;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .dropdown {
    position: fixed;
    min-width: 260px;
    max-width: 340px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #1f1d1a;
    color: #ede8df;
    border: 1px solid #3d3730;
    border-radius: 12px;
    box-shadow:
      0 18px 40px rgba(0, 0, 0, 0.45),
      0 4px 12px rgba(0, 0, 0, 0.25);
    pointer-events: auto;
    opacity: 0;
    transform: translateY(-6px) scale(0.97);
    transform-origin: top left;
    transition:
      opacity 170ms cubic-bezier(0.16, 1, 0.3, 1),
      transform 190ms cubic-bezier(0.16, 1, 0.3, 1);
    overflow: visible;
    user-select: none;
  }

  .dropdown.open {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  .dropdown.closing {
    opacity: 0;
    transform: translateY(-4px) scale(0.975);
    transition:
      opacity 110ms ease-in,
      transform 110ms ease-in;
  }

  .caret {
    position: absolute;
    top: -6px;
    left: 22px;
    width: 10px;
    height: 10px;
    background: #1f1d1a;
    border-left: 1px solid #3d3730;
    border-top: 1px solid #3d3730;
    transform: rotate(45deg);
    pointer-events: none;
  }

  .dropdown.side-right .caret {
    top: 18px;
    left: -6px;
    border-left: 1px solid #3d3730;
    border-bottom: 1px solid #3d3730;
    border-top: none;
    border-right: none;
  }

  .list-wrap {
    position: relative;
    overflow: hidden;
    border-radius: 12px 12px 0 0;
  }

  .list-wrap::before,
  .list-wrap::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    height: 18px;
    pointer-events: none;
    z-index: 2;
    opacity: 0;
    transition: opacity 160ms ease;
  }

  .list-wrap::before {
    top: 0;
    background: linear-gradient(
      to bottom,
      rgba(15, 13, 11, 0.9),
      rgba(15, 13, 11, 0)
    );
  }

  .list-wrap::after {
    bottom: 0;
    background: linear-gradient(
      to top,
      rgba(15, 13, 11, 0.9),
      rgba(15, 13, 11, 0)
    );
  }

  .list-wrap.can-scroll-up::before {
    opacity: 1;
  }

  .list-wrap.can-scroll-down::after {
    opacity: 1;
  }

  .list {
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 240px;
    overflow-y: auto;
  }

  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    text-align: left;
    cursor: pointer;
    transform: scale(1);
    transition:
      background-color 140ms ease,
      transform 95ms cubic-bezier(0.2, 0, 0, 1);
  }

  .item:hover,
  .item.active {
    background: rgba(217, 119, 87, 0.16);
  }

  .item:hover .meta,
  .item.active .meta {
    transform: translateX(2px);
  }

  .item:active,
  .item.pressing {
    transform: scale(0.96);
    background: rgba(217, 119, 87, 0.24);
  }

  .avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #292622;
    border: 1px solid #47413a;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: #d97757;
    flex-shrink: 0;
    transition: transform 140ms ease, border-color 140ms ease;
  }

  .item:hover .avatar,
  .item.active .avatar {
    border-color: rgba(217, 119, 87, 0.55);
  }

  .meta {
    min-width: 0;
    flex: 1;
    transition: transform 140ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .user {
    font-size: 13px;
    font-weight: 600;
    color: #f3efe8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    font-size: 11px;
    color: #a39c91;
  }

  .dots {
    letter-spacing: 1.5px;
    font-size: 10px;
  }

  .site-tag {
    color: #756f66;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 9px 12px;
    border: none;
    border-top: 1px solid #332f2a;
    border-radius: 0 0 12px 12px;
    background: #1a1815;
    color: #a39c91;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transform: scale(1);
    transition:
      background-color 140ms ease,
      color 140ms ease,
      transform 95ms cubic-bezier(0.2, 0, 0, 1);
  }

  .footer:hover {
    background: #24211d;
    color: #ede8df;
  }

  .footer:active,
  .footer.pressing {
    transform: scale(0.975);
  }

  .signed-out {
    padding: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .signed-out-text {
    font-size: 12.5px;
    color: #a39c91;
    line-height: 1.35;
  }

  .signed-out-text strong {
    color: #ede8df;
    font-weight: 600;
  }

  .signin-btn {
    padding: 6px 11px;
    border-radius: 7px;
    border: 1px solid rgba(217, 119, 87, 0.5);
    background: rgba(217, 119, 87, 0.16);
    color: #d97757;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transform: scale(1);
    transition:
      background-color 140ms ease,
      color 140ms ease,
      transform 95ms cubic-bezier(0.2, 0, 0, 1);
  }

  .signin-btn:hover {
    background: #d97757;
    color: #fff;
  }

  .signin-btn:active,
  .signin-btn.pressing {
    transform: scale(0.94);
  }

  .inline-btn {
    position: fixed;
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: 1px solid rgba(217, 119, 87, 0.5);
    background: #24211d;
    color: #d97757;
    font-size: 11px;
    font-weight: 700;
    display: none;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    pointer-events: auto;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
    transform: scale(1);
    transition:
      background-color 140ms ease,
      border-color 140ms ease,
      color 140ms ease,
      transform 95ms cubic-bezier(0.2, 0, 0, 1);
  }

  .inline-btn:hover {
    background: #d97757;
    border-color: #d97757;
    color: #fff;
  }

  .inline-btn:active,
  .inline-btn.pressing {
    transform: scale(0.88);
  }

  @keyframes iafShimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .skeleton-box {
    width: 100%;
    height: 46px;
    border-radius: 8px;
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 25%,
      rgba(255, 255, 255, 0.09) 50%,
      rgba(255, 255, 255, 0.04) 75%
    );
    background-size: 200% 100%;
    animation: iafShimmer 1.3s ease-in-out infinite;
  }
`;

export type InlineDropdownCallbacks = {
  onIconClick: () => void;
  onSelect: (match: AutofillMatch) => void;
  onGenerate: (password: string) => void;
  onOpenPasssy: () => void;
};

export class InlineAutofillDropdown {
  private host: HTMLDivElement;
  private shadow: ShadowRoot;
  private dropdown: HTMLDivElement;
  private inlineBtn: HTMLButtonElement;
  private matches: AutofillMatch[] = [];
  private pendingGeneratedPassword: string | null = null;
  private activeIndex = -1;
  private closeTimer: number | null = null;
  private callbacks: InlineDropdownCallbacks;

  constructor(callbacks: InlineDropdownCallbacks) {
    this.callbacks = callbacks;

    const existing = document.getElementById(HOST_ID);
    if (existing) existing.remove();

    this.host = document.createElement("div");
    this.host.id = HOST_ID;
    this.shadow = this.host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = STYLES;

    this.inlineBtn = document.createElement("button");
    this.inlineBtn.type = "button";
    this.inlineBtn.className = "inline-btn";
    this.inlineBtn.title = "Autofill with Passsy";
    this.inlineBtn.appendChild(createLogoImg(16));
    this.inlineBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
    });
    this.inlineBtn.addEventListener("click", () => {
      this.callbacks.onIconClick();
    });

    this.dropdown = document.createElement("div");
    this.dropdown.className = "dropdown";
    this.dropdown.setAttribute("role", "listbox");

    // Prevent input blur before click/press animation completes
    this.dropdown.addEventListener("pointerdown", (e) => {
      e.preventDefault();
    });

    this.shadow.append(style, this.inlineBtn, this.dropdown);
    document.documentElement.appendChild(this.host);
  }

  showIcon(anchor: HTMLElement): void {
    this.positionIcon(anchor);
    this.inlineBtn.style.display = "flex";
  }

  hideIcon(): void {
    this.inlineBtn.style.display = "none";
  }

  positionIcon(anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 18) {
      this.hideIcon();
      return;
    }
    const left = Math.min(rect.right - 30, window.innerWidth - 32);
    const top = rect.top + (rect.height - 24) / 2;
    this.inlineBtn.style.left = `${Math.max(4, left)}px`;
    this.inlineBtn.style.top = `${Math.max(4, top)}px`;
  }

  isOpen(): boolean {
    return this.dropdown.classList.contains("open");
  }

  containsTarget(target: EventTarget | null): boolean {
    return (
      target instanceof Node &&
      (this.host === target || this.host.contains(target))
    );
  }

  showLoading(anchor: HTMLElement): void {
    this.pendingGeneratedPassword = null;
    this.matches = [];
    this.activeIndex = -1;
    this.dropdown.innerHTML = "";

    const caret = document.createElement("div");
    caret.className = "caret";

    const list = document.createElement("div");
    list.className = "list";

    const skel = document.createElement("div");
    skel.className = "skeleton-box";
    list.appendChild(skel);

    this.dropdown.append(caret, list);
    this.positionUnder(anchor);
    this.openAnimated();
  }

  showMatches(anchor: HTMLElement, matches: AutofillMatch[]): void {
    this.pendingGeneratedPassword = null;
    this.matches = matches;
    this.activeIndex = matches.length > 0 ? 0 : -1;
    this.renderMatches();
    this.positionUnder(anchor);
    this.openAnimated();
  }

  showGenerator(anchor: HTMLElement, generatedPassword: string): void {
    this.matches = [];
    this.pendingGeneratedPassword = generatedPassword;
    this.activeIndex = 0;
    this.renderGenerator(generatedPassword);
    this.positionUnder(anchor);
    this.openAnimated();
  }

  showSignedOut(anchor: HTMLElement): void {
    this.pendingGeneratedPassword = null;
    this.matches = [];
    this.activeIndex = -1;
    this.renderSignedOut();
    this.positionUnder(anchor);
    this.openAnimated();
  }

  showEmpty(anchor: HTMLElement, host: string): void {
    this.pendingGeneratedPassword = null;
    this.matches = [];
    this.activeIndex = -1;
    this.renderEmpty(host);
    this.positionUnder(anchor);
    this.openAnimated();
  }

  positionUnder(anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    const sideWidth = 260;
    const spaceRight = window.innerWidth - rect.right;

    if (spaceRight >= sideWidth + 16) {
      this.dropdown.classList.add("side-right");
      this.dropdown.style.width = `${sideWidth}px`;
      this.dropdown.style.left = `${rect.right + 10}px`;
      this.dropdown.style.top = `${Math.max(8, rect.top)}px`;
    } else {
      this.dropdown.classList.remove("side-right");
      const width = Math.min(Math.max(rect.width, 260), 340);
      const maxLeft = Math.max(8, window.innerWidth - width - 8);
      const left = Math.min(Math.max(8, rect.left), maxLeft);
      const top = rect.bottom + 8;

      this.dropdown.style.width = `${width}px`;
      this.dropdown.style.left = `${left}px`;
      this.dropdown.style.top = `${top}px`;
    }
  }

  moveSelection(delta: 1 | -1): void {
    if (this.matches.length === 0) return;
    this.activeIndex =
      (this.activeIndex + delta + this.matches.length) % this.matches.length;
    const items = this.dropdown.querySelectorAll<HTMLButtonElement>(".item");
    items.forEach((el, idx) => {
      el.classList.toggle("active", idx === this.activeIndex);
      if (idx === this.activeIndex) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  confirmSelection(): boolean {
    if (this.pendingGeneratedPassword !== null) {
      const btn = this.dropdown.querySelector<HTMLButtonElement>(".item");
      const pwd = this.pendingGeneratedPassword;
      this.triggerWithPress(btn ?? undefined, () =>
        this.callbacks.onGenerate(pwd),
      );
      return true;
    }
    if (this.activeIndex < 0 || this.activeIndex >= this.matches.length) {
      return false;
    }
    const items = this.dropdown.querySelectorAll<HTMLButtonElement>(".item");
    const activeBtn = items[this.activeIndex];
    const match = this.matches[this.activeIndex];
    if (!match) return false;
    this.triggerWithPress(activeBtn, () => this.callbacks.onSelect(match));
    return true;
  }

  close(): void {
    this.pendingGeneratedPassword = null;
    if (!this.isOpen()) return;
    if (this.closeTimer !== null) {
      window.clearTimeout(this.closeTimer);
    }
    this.dropdown.classList.remove("open");
    this.dropdown.classList.add("closing");
    this.closeTimer = window.setTimeout(() => {
      this.dropdown.classList.remove("closing");
      this.dropdown.style.display = "none";
      this.closeTimer = null;
    }, 115);
  }

  destroy(): void {
    if (this.closeTimer !== null) {
      window.clearTimeout(this.closeTimer);
    }
    this.host.remove();
  }

  private openAnimated(): void {
    if (this.closeTimer !== null) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.dropdown.classList.remove("closing");
    this.dropdown.style.display = "block";
    // Force reflow so transition plays from initial state
    void this.dropdown.offsetWidth;
    this.dropdown.classList.add("open");
  }

  private triggerWithPress(
    el: HTMLElement | undefined,
    action: () => void,
  ): void {
    if (!el) {
      action();
      this.close();
      return;
    }
    el.classList.add("pressing");
    window.setTimeout(() => {
      el.classList.remove("pressing");
      action();
      this.close();
    }, 105);
  }

  private renderMatches(): void {
    this.dropdown.innerHTML = "";

    const caret = document.createElement("div");
    caret.className = "caret";
    this.dropdown.appendChild(caret);

    const listWrap = document.createElement("div");
    listWrap.className = "list-wrap";

    const list = document.createElement("div");
    list.className = "list";

    const updateScrollShadows = () => {
      const canUp = list.scrollTop > 2;
      const canDown =
        list.scrollTop + list.clientHeight < list.scrollHeight - 2;
      listWrap.classList.toggle("can-scroll-up", canUp);
      listWrap.classList.toggle("can-scroll-down", canDown);
    };

    list.addEventListener("scroll", updateScrollShadows, { passive: true });

    this.matches.forEach((match, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === this.activeIndex ? "item active" : "item";
      btn.setAttribute("role", "option");

      const avatar = document.createElement("div");
      avatar.className = "avatar";
      avatar.appendChild(createLogoImg(16));

      const meta = document.createElement("div");
      meta.className = "meta";

      const user = document.createElement("div");
      user.className = "user";
      user.textContent = match.username?.trim() || match.email;

      const sub = document.createElement("div");
      sub.className = "sub";

      const dots = document.createElement("span");
      dots.className = "dots";
      dots.textContent = "••••••••••";

      const siteTag = document.createElement("span");
      siteTag.className = "site-tag";
      siteTag.textContent = `· ${match.site}`;

      sub.append(dots, siteTag);
      meta.append(user, sub);
      btn.append(avatar, meta);

      btn.addEventListener("mouseenter", () => {
        this.activeIndex = idx;
        list.querySelectorAll(".item").forEach((el, i) => {
          el.classList.toggle("active", i === idx);
        });
      });

      btn.addEventListener("click", () => {
        this.triggerWithPress(btn, () => this.callbacks.onSelect(match));
      });

      list.appendChild(btn);
    });

    const footer = document.createElement("button");
    footer.type = "button";
    footer.className = "footer";
    footer.innerHTML = `<span>Manage passwords in Passsy...</span><span>&#8599;</span>`;
    footer.addEventListener("click", () => {
      this.triggerWithPress(footer, () => this.callbacks.onOpenPasssy());
    });

    listWrap.appendChild(list);
    this.dropdown.append(listWrap, footer);
    requestAnimationFrame(updateScrollShadows);
  }

  isShowingGenerator(): boolean {
    return this.isOpen() && this.pendingGeneratedPassword !== null;
  }

  private renderGenerator(generatedPassword: string): void {
    this.dropdown.innerHTML = "";

    const caret = document.createElement("div");
    caret.className = "caret";

    const list = document.createElement("div");
    list.className = "list";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item active";
    btn.setAttribute("role", "option");

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "✦";

    const meta = document.createElement("div");
    meta.className = "meta";

    const title = document.createElement("div");
    title.className = "user";
    title.style.color = "#d97757";
    title.textContent = "Generate & fill strong password";

    const sub = document.createElement("div");
    sub.className = "sub";
    sub.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace";
    sub.textContent = generatedPassword;

    meta.append(title, sub);
    btn.append(avatar, meta);

    btn.addEventListener("click", () => {
      this.triggerWithPress(btn, () =>
        this.callbacks.onGenerate(generatedPassword),
      );
    });

    list.appendChild(btn);
    this.dropdown.append(caret, list);
  }

  private renderEmpty(host: string): void {
    this.dropdown.innerHTML = "";

    const caret = document.createElement("div");
    caret.className = "caret";

    const msg = document.createElement("div");
    msg.style.padding = "12px 14px";
    msg.style.fontSize = "12.5px";
    msg.style.color = "#a39c91";
    msg.style.lineHeight = "1.4";
    msg.innerHTML = `No passwords saved for <strong style="color: #ede8df; font-weight: 600;"></strong>`;
    const strong = msg.querySelector("strong");
    if (strong) strong.textContent = host;

    const footer = document.createElement("button");
    footer.type = "button";
    footer.className = "footer";
    footer.innerHTML = `<span>Manage passwords in Passsy...</span><span>&#8599;</span>`;
    footer.addEventListener("click", () => {
      this.triggerWithPress(footer, () => this.callbacks.onOpenPasssy());
    });

    this.dropdown.append(caret, msg, footer);
  }

  private renderSignedOut(): void {
    this.dropdown.innerHTML = "";

    const caret = document.createElement("div");
    caret.className = "caret";

    const box = document.createElement("div");
    box.className = "signed-out";

    const text = document.createElement("div");
    text.className = "signed-out-text";
    text.innerHTML = `Sign in to <strong>Passsy</strong> to autofill`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "signin-btn";
    btn.textContent = "Open";
    btn.addEventListener("click", () => {
      this.triggerWithPress(btn, () => this.callbacks.onOpenPasssy());
    });

    box.append(text, btn);
    this.dropdown.append(caret, box);
  }
}
