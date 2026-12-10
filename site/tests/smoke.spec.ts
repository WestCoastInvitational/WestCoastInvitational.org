import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentPages, redirectPages, removedPages, slash, watch, loadFully, findPageProblems } from "./site";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));

for (const path of contentPages) {
  test(`page ${path}`, async ({ page, baseURL }, testInfo) => {
    const problems = await watch(page, baseURL!);
    const response = await page.goto(path);
    expect(response?.status(), `${path} should load`).toBe(200);
    await loadFully(page);
    problems.push(...(await findPageProblems(page)));
    if (process.env.SHOTS) {
      const name = path === "/" ? "home" : path.slice(1, -1).replaceAll("/", "--");
      const file = join(testInfo.project.outputDir, "shots", testInfo.project.name, `${name}.png`);
      // Finish fade-ins first, or blocks that just scrolled into view come out half transparent.
      await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
    }
    expect(problems, `problems on ${path}`).toEqual([]);
  });
}

test.describe("site-wide", () => {
  // These read files or plain HTTP, so one browser is enough.
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile);

  test("every built page is in the menu, a redirect, or the 404", () => {
    const built: string[] = [];
    const walk = (dir: string, route: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) walk(`${dir}${entry.name}/`, `${route}${entry.name}/`);
        else if (entry.name === "index.html") built.push(route);
      }
    };
    walk(dist, "/");
    const known = new Set([...contentPages, ...redirectPages.map((r) => r.path)]);
    expect(built.filter((route) => !known.has(route)), "built pages with no menu entry").toEqual([]);
    expect([...known].filter((route) => !built.includes(route)), "menu entries that were not built").toEqual([]);
  });

  test("redirects point where they should", async ({ request, page, baseURL }) => {
    for (const { path, to } of redirectPages) {
      const html = await (await request.get(path)).text();
      expect(html, `${path} redirect target`).toContain(`url=${to.startsWith("/") ? slash(to) : to}`);
    }
    // Follow the on-site ones all the way.
    for (const { path, to } of redirectPages.filter((r) => r.to.startsWith("/"))) {
      await page.goto(path);
      await expect(page, `${path} should land on ${to}`).toHaveURL(new URL(slash(to), baseURL).href);
    }
  });

  test("unknown and removed pages show the 404 page", async ({ request, page }) => {
    for (const path of ["/no-such-page/", ...removedPages]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
    await page.goto("/no-such-page/");
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("search index only lists real pages", async ({ request }) => {
    const index: { path: string; title: string }[] = await (await request.get("/search.json")).json();
    const paths = index.map((entry) => (entry.path.endsWith("/") ? entry.path : `${entry.path}/`));
    expect(paths.filter((p) => !contentPages.includes(p)), "indexed pages that don't exist").toEqual([]);
    expect(contentPages.filter((p) => !paths.includes(p)), "pages missing from search").toEqual([]);
  });
});
