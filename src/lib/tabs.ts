import { browser } from "wxt/browser";

/**
 * Returns the active tab's normalized hostname (without `www.`),
 * or `null` for non-http(s) tabs like `chrome://` or `about:`.
 */
export async function getActiveTabHost(): Promise<string | null> {
  try {
    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });

    const rawUrl = tab?.url;
    if (!rawUrl) return null;

    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    return parsed.hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

function getRootDomain(host: string): string {
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  return parts.slice(-2).join(".");
}

/**
 * Matches a saved `recordSite` (full URL, hostname, or short name like `"github"`)
 * against the active tab's normalized hostname.
 */
export function matchesHost(
  recordSite: string,
  activeHost: string | null,
): boolean {
  if (!activeHost) return false;

  const cleanHost = activeHost.toLowerCase().replace(/^www\./, "");
  let site = recordSite.trim().toLowerCase();

  if (/^https?:\/\//.test(site)) {
    try {
      site = new URL(site).hostname;
    } catch {
      // Keep raw string if URL parsing fails
    }
  }

  site = site.replace(/^www\./, "").split("/")[0] ?? "";
  if (!site) return false;

  if (site === cleanHost) return true;
  if (
    site.includes(".") &&
    (cleanHost.endsWith(`.${site}`) || site.endsWith(`.${cleanHost}`))
  ) {
    return true;
  }

  // Sibling subdomains (e.g. accounts.google.com <-> myaccount.google.com)
  if (site.includes(".") && getRootDomain(site) === getRootDomain(cleanHost)) {
    return true;
  }

  // Short site names without dots (e.g. "github") match domain labels (excluding TLD)
  if (!site.includes(".")) {
    const labels = cleanHost.split(".");
    const nonTldLabels = labels.length > 1 ? labels.slice(0, -1) : labels;
    return nonTldLabels.includes(site);
  }

  return false;
}
