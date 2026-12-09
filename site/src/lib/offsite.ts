import { redirects } from "../data/links";

const SITE = import.meta.env.SITE ? new URL(import.meta.env.SITE).host : "";

/**
 * True when a link takes the visitor to another website: an http(s) link to another domain,
 * or one of the site's short links (like /discord) that forwards to one. Those get the ↗ arrow
 * (<Arrow dir="out">); pages on this site, email, and phone links get the plain → arrow.
 */
export function leavesSite(href: string): boolean {
  if (/^https?:\/\//i.test(href)) return new URL(href).host !== SITE;
  const short = redirects.find((r) => `/${r.from}` === href.replace(/\/+$/, ""));
  return short ? leavesSite(short.to) : false;
}
