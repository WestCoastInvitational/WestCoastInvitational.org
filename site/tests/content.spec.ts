import { test, expect } from "@playwright/test";
import { schedule } from "../src/data/schedule";
import { event } from "../src/data/event";
import { sections, isSoon, navPages } from "../src/data/nav";
import { extras, isReady, extraPath } from "../src/data/extras";
import { soonText } from "../src/data/soon";

// Content checks don't depend on screen size.
test.skip(({ isMobile }) => isMobile);

const time = (label: string) => {
  const item = schedule.find((s) => s.label === label);
  if (!item) throw new Error(`Schedule has no "${label}"`);
  return item.time;
};

test("the signup deadline shows wherever teams sign up, and isn't 'announcing soon' anymore", async ({ page }) => {
  await page.goto("/teams/");
  await expect(page.locator(".answer__facts div", { has: page.locator("dt", { hasText: "Signups close" }) }).locator("dd")).toHaveText(event.signupCloses);
  await page.goto("/teams/signup/");
  await expect(page.locator("main")).toContainText(`The form closes ${event.signupCloses}.`);
  await expect(page.locator(".soonitem h2, .soonitem h3", { hasText: /deadline/i })).toHaveCount(0);
  await page.goto("/");
  await expect(page.locator(".steps")).toContainText(`Signups are open until ${event.signupCloses}.`);
});

test("venue arrival times come from the schedule", async ({ page }) => {
  await page.goto("/event/venue/");
  const arrival = page.locator("section", { has: page.getByRole("heading", { name: "Parking & arrival" }) });
  for (const label of ["Venue opens", "Team check-in", "Robot inspection"]) {
    await expect(arrival.locator("div", { has: page.locator("dt", { hasText: label }) }).locator("dd")).toHaveText(time(label));
  }
  await expect(arrival.getByText("Free parking on site in the Foss lot.")).toBeVisible();
});

test("schedule page lists every row, all the same size", async ({ page }) => {
  await page.goto("/event/schedule/");
  const rows = page.locator(".timeline li");
  await expect(rows).toHaveCount(schedule.length);
  for (const [i, item] of schedule.entries()) {
    await expect(rows.nth(i).locator("time")).toHaveText(item.time);
    await expect(rows.nth(i).locator("span")).toHaveText(item.label);
  }
  // Every label should render at one size now that no row is singled out.
  const sizes = await rows.locator("span").evaluateAll((spans) => new Set(spans.map((s) => getComputedStyle(s).fontSize)).size);
  expect(sizes).toBe(1);
});

// Extras has its own lineup layout instead of cards.
for (const section of sections.filter((s) => navPages(s).length > 1 && s.id !== "extras")) {
  test(`${section.path} hub cards match the visible menu`, async ({ page }) => {
    const visible = navPages(section);
    await page.goto(`${section.path}/`);
    const cards = page.locator(".cards li");
    await expect(cards).toHaveCount(visible.length);
    for (const [i, entry] of visible.entries()) {
      const card = cards.nth(i);
      await expect(card.locator(".cards__title")).toHaveText(entry.title);
      await expect(card.locator("a")).toHaveAttribute("href", `${entry.path}/`);
      // A page with no blurb gets no caption element at all, not an empty one.
      if (entry.blurb) await expect(card.locator(".cards__blurb")).toHaveText(entry.blurb);
      else await expect(card.locator(".cards__blurb")).toHaveCount(0);
      await expect(card.locator(".soon")).toHaveCount(0);
    }
  });
}

test("extras lineup lists every extra and links each to its page", async ({ page }) => {
  await page.goto("/extras/");
  await expect(page.locator(".lineup li")).toHaveCount(extras.length);
  const hrefs = await page.locator(".lineup a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(hrefs.sort()).toEqual(extras.map((extra) => `${extraPath(extra)}/`).sort());
});

test("extras with no details yet say announcing soon on their page", async ({ page }) => {
  const waiting = extras.filter((extra) => !isReady(extra) && !extra.ownPage);
  expect(waiting.length, "this test needs at least one extra without details").toBeGreaterThan(0);
  for (const extra of waiting) {
    await page.goto(`${extraPath(extra)}/`);
    await expect(page.locator("h1")).toHaveText(extra.title);
    await expect(page.locator(".soonitem .soon").first()).toHaveText(soonText());
  }
});

test("announcing-soon pages sit at the bottom of every menu", () => {
  for (const section of sections) {
    const firstSoon = section.pages.findIndex(isSoon);
    if (firstSoon === -1) continue;
    const readyAfter = section.pages.slice(firstSoon).filter((p) => !isSoon(p)).map((p) => p.title);
    expect(readyAfter, `${section.menu}: ready pages listed below an announcing-soon page`).toEqual([]);
  }
});

test("the nav dropdowns hide announcing-soon pages", async ({ page }) => {
  await page.goto("/");
  for (const [n, section] of sections.entries()) {
    const visible = navPages(section);
    const links = page.locator(".nav__item").nth(n).locator(".nav__drop > li > a");
    await expect(links).toHaveCount(visible.length);
    for (const [i, entry] of visible.entries()) {
      await expect(links.nth(i)).toHaveAttribute("href", `${entry.path}/`);
    }
  }
});

test("side menus and pagers hide announcing-soon pages", async ({ page }) => {
  await page.goto("/event/health-safety/");
  const eventLinks = page.locator(".sub__side li a");
  const visibleEvent = navPages(sections.find((s) => s.id === "event")!);
  await expect(eventLinks).toHaveCount(visibleEvent.length);
  await expect(page.locator(".pager__next")).toHaveCount(0);
  await expect(page.locator('a[href="/event/food/"]')).toHaveCount(0);
});

test("menu has no links to removed pages", async ({ page }) => {
  await page.goto("/teams/");
  await expect(page.locator('a[href*="parking-load-in"], a[href*="venue-maps"]')).toHaveCount(0);
});

test("photos open full size in the lightbox and close again", async ({ page }) => {
  await page.goto("/extras/photos/");
  const card = page.locator("[data-full]").first();
  const full = await card.getAttribute("data-full");
  const alt = await card.getAttribute("data-alt");
  await card.click();

  const box = page.locator("dialog.lightbox");
  await expect(box).toHaveAttribute("open", "");
  const big = box.locator("img");
  // It shows the thumbnail first, then swaps in the sharp version once that has loaded.
  // The script copies an image's .src, which is always absolute, so compare absolute URLs.
  await expect(big).toHaveAttribute("src", new URL(full!, page.url()).href);
  expect(await big.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  if (alt) await expect(big).toHaveAttribute("alt", alt);

  await page.keyboard.press("Escape");
  await expect(box).not.toHaveAttribute("open");
});
