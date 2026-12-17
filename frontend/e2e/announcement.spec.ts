import { test, expect } from "@playwright/test";
import { announcement } from "../src/lib/announcement";

const VIEWPORTS = [
  { name: "mobile-sm (360px)", width: 360, height: 780 },
  { name: "mobile-lg (430px)", width: 430, height: 932 },
  { name: "desktop (1280px)", width: 1280, height: 800 },
];

test("announcement renders full text without app chrome", async ({ page }) => {
  await page.goto("/announcement");

  const main = page.locator("main");
  await expect(main).toHaveAttribute("dir", "rtl");
  await expect(page.locator("nav")).toHaveCount(0);

  const paragraphs = page.locator("article p");
  await expect(paragraphs).toHaveCount(announcement.paragraphs.length);
  for (const [i, text] of announcement.paragraphs.entries()) {
    await expect(paragraphs.nth(i)).toHaveText(text);
  }

  await expect(page.locator("article header")).toHaveText("@ahplogs");
  await expect(page.locator("article footer")).toHaveText("@ahplogs");
  await expect(page.locator('bdi[dir="ltr"]', { hasText: "Knowledge Sharing" })).toHaveCount(1);
});

for (const vp of VIEWPORTS) {
  test(`announcement is centred with no horizontal overflow — ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/announcement");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    const box = await page.locator("article").boundingBox();
    expect(box).not.toBeNull();
    const centreOffset = Math.abs(box!.x + box!.width / 2 - vp.width / 2);
    expect(centreOffset).toBeLessThan(4);
  });
}
