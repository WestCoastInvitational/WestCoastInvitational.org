import { test, expect } from "@playwright/test";
import { schedule } from "../src/data/schedule";
import { sections } from "../src/data/nav";

// Content checks don't depend on screen size.
test.skip(({ isMobile }) => isMobile);

const time = (label: string) => {
  const item = schedule.find((s) => s.label === label);
  if (!item) throw new Error(`Schedule has no "${label}"`);
  return item.time;
};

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
for (const section of sections.filter((s) => s.pages.length > 1 && s.id !== "extras")) {
  test(`${section.path} hub cards match the menu`, async ({ page }) => {
    await page.goto(`${section.path}/`);
    const cards = page.locator(".cards li");
    await expect(cards).toHaveCount(section.pages.length);
    for (const [i, entry] of section.pages.entries()) {
      const card = cards.nth(i);
      await expect(card.locator(".cards__title")).toHaveText(entry.title);
      await expect(card.locator("a")).toHaveAttribute("href", `${entry.path}/`);
      // A page with no blurb gets no caption element at all, not an empty one.
      if (entry.blurb) await expect(card.locator(".cards__blurb")).toHaveText(entry.blurb);
      else await expect(card.locator(".cards__blurb")).toHaveCount(0);
    }
  });
}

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
