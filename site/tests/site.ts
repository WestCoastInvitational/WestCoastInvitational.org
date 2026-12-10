import type { Page } from "@playwright/test";
import { sections } from "../src/data/nav";
import { redirects } from "../src/data/links";

export const slash = (path: string) => (path.endsWith("/") ? path : `${path}/`);

/** Every real page, from the same menu data the site is built from. */
export const contentPages = [
  "/",
  ...sections.flatMap((section) => [section.path, ...section.pages.map((page) => page.path)]),
].map(slash);

export const redirectPages = redirects.map((r) => ({ path: slash(`/${r.from}`), to: r.to }));
const offsiteRedirects = redirects.filter((r) => /^https?:\/\//i.test(r.to)).map((r) => slash(`/${r.from}`));

/** Pages that were removed on purpose. They must stay gone. */
export const removedPages = ["/teams/parking-load-in/", "/teams/venue-maps/"];

/**
 * Blocks off-site requests (maps, video embeds) so tests don't depend on the network,
 * and records anything that goes wrong on the site's own origin.
 */
export async function watch(page: Page, origin: string) {
  const problems: string[] = [];
  const local = (url: string) => url.startsWith(origin);
  await page.route((url) => !local(url.href), (route) => route.abort());
  page.on("pageerror", (error) => problems.push(`uncaught error: ${error.message}`));
  page.on("console", (message) => {
    const where = message.location().url;
    if (message.type() === "error" && (!where || local(where))) problems.push(`console error: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (local(response.url()) && response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  page.on("requestfailed", (request) => {
    if (local(request.url())) problems.push(`request failed: ${request.url()} (${request.failure()?.errorText})`);
  });
  return problems;
}

/** Scrolls top to bottom so lazy images load and scroll-triggered scripts run, then waits for the network to settle. */
export async function loadFully(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(200, window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
}

/** Problems that can be read straight off the rendered page. Runs in the browser. */
export function findPageProblems(page: Page) {
  return page.evaluate((offsitePaths: string[]) => {
    const problems: string[] = [];
    const describe = (el: Element) =>
      el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "") + [...el.classList].map((c) => `.${c}`).join("");

    // Sideways scrolling on a phone almost always means something is too wide.
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width + 1) {
      // Stop below <body>: its overflow-x: hidden is handed to the viewport, and iOS Safari still scrolls sideways.
      const clipped = (el: Element) => {
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          if (getComputedStyle(a).overflowX !== "visible") return true;
        }
        return false;
      };
      const wide = [...document.body.querySelectorAll("*")]
        .filter((el) => el.getBoundingClientRect().right > width + 1 && !clipped(el))
        .slice(0, 5)
        .map(describe);
      problems.push(`page scrolls sideways (${document.documentElement.scrollWidth}px > ${width}px): ${wide.join(", ")}`);
    }

    for (const img of document.images) {
      if (!img.hasAttribute("alt")) problems.push(`image with no alt attribute: ${img.currentSrc || img.src}`);
      // An <img> with no source yet is a slot that a script fills, like the lightbox. tests/content.spec.ts checks that one.
      const hasSource = img.getAttribute("src") || img.getAttribute("srcset");
      if (hasSource && img.complete && img.naturalWidth === 0) problems.push(`broken image: ${img.currentSrc || img.src}`);
    }

    const h1s = document.querySelectorAll("h1").length;
    if (h1s !== 1) problems.push(`expected 1 <h1>, found ${h1s}`);

    // Text that leaked from a missing value in the data files.
    const leaked = document.body.innerText.match(/\bundefined\b|\bNaN\b|\[object Object\]/);
    if (leaked) problems.push(`page text contains "${leaked[0]}"`);
    const description = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    if (!description.trim() || /undefined/.test(description)) problems.push(`bad meta description: "${description}"`);
    if (!document.title.trim() || /undefined/.test(document.title)) problems.push(`bad title: "${document.title}"`);

    // Text elements that render with nothing in them leave odd gaps.
    const media = "img, svg, picture, video, iframe, input, time";
    for (const el of document.querySelectorAll("h1, h2, h3, h4, p, li, dt, dd, figcaption")) {
      // Live regions start empty on purpose: screen readers announce what scripts put in them later.
      if (el.closest("[aria-hidden='true'], [aria-live]") || el.querySelector(media)) continue;
      if (!el.textContent?.trim()) problems.push(`empty <${el.tagName.toLowerCase()}>: ${el.outerHTML.slice(0, 90)}`);
    }

    const seen = new Set<string>();
    for (const el of document.querySelectorAll("[id]")) {
      if (seen.has(el.id)) problems.push(`duplicate id: #${el.id}`);
      seen.add(el.id);
    }

    for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      const id = decodeURIComponent(a.getAttribute("href")!.slice(1));
      if (id && !document.getElementById(id)) problems.push(`link to missing anchor: #${id}`);
    }

    const offsiteSet = new Set(offsitePaths);
    for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
      const raw = a.getAttribute("href")!;
      const isHttp = a.protocol === "http:" || a.protocol === "https:";
      const pathname = a.pathname.endsWith("/") ? a.pathname : `${a.pathname}/`;
      const isExternal = isHttp && (a.origin !== location.origin || offsiteSet.has(pathname));
      const target = a.getAttribute("target");
      const rel = new Set((a.getAttribute("rel") ?? "").toLowerCase().split(/\s+/).filter(Boolean));
      if (isExternal) {
        if (target !== "_blank") problems.push(`external link opens in current tab: ${raw}`);
        if (!rel.has("noopener") || !rel.has("noreferrer")) problems.push(`external link missing rel="noopener noreferrer": ${raw}`);
      } else if (target === "_blank") {
        problems.push(`internal link opens in new tab: ${raw}`);
      }
    }

    return [...new Set(problems)];
  }, offsiteRedirects);
}
