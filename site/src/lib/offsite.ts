import { redirects } from "../data/links";
import { sitePath } from "./url";

const SITE = import.meta.env.SITE ? new URL(import.meta.env.SITE).host : "";

/**
 * True when a link takes the visitor to another website: an http(s) link to another domain,
 * or one of the site's short links (like /discord) that forwards to one. Those get the ↗ arrow
 * (<Arrow dir="out">) and open in a new tab; pages on this site, email, and phone links stay in
 * the current tab and get the plain → arrow.
 */
export function leavesSite(href: string): boolean {
  if (/^https?:\/\//i.test(href)) return new URL(href).host !== SITE;
  if (!href.startsWith("/")) return false;
  const path = sitePath(href.split(/[?#]/)[0]).replace(/\/+$/, "");
  const short = redirects.find((r) => `/${r.from}` === path);
  return short ? leavesSite(short.to) : false;
}

/** Attributes that open an external link in a new tab. Spread onto <a>: `<a href={...} {...offsite(href)}>`. */
export function offsite(href: string): Partial<{ target: "_blank"; rel: "noopener noreferrer" }> {
  return leavesSite(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
