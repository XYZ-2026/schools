import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const cards = (page: Page) => page.locator('article').filter({ has: page.getByRole('button', { name: /^View profile of / }) });

test.beforeEach(async ({ page }) => {
  await page.goto('/schools');
  await expect(cards(page).first()).toBeVisible({ timeout: 30_000 });
});

test('cards fit the screen with no sideways scroll', async ({ page }, info) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // Wait for the first 6 photos, then save a screenshot for visual review
  const first = cards(page).first();
  await first.scrollIntoViewIfNeeded();
  for (let i = 0; i < 6; i++) {
    const img = cards(page).nth(i).locator('img');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  }
  // Page coordinates of the first 6 cards (boundingBox is relative to the visible window)
  const area = await page.evaluate(() => {
    const els = [...document.querySelectorAll('article')].slice(0, 6).map((el) => el.getBoundingClientRect());
    return { top: els[0].top + window.scrollY, bottom: Math.max(...els.map((r) => r.bottom)) + window.scrollY };
  });
  await page.screenshot({
    path: `test-results/screens/cards-after-${info.project.name}.png`,
    fullPage: true,
    clip: { x: 0, y: area.top - 16, width: page.viewportSize()!.width, height: area.bottom - area.top + 32 },
  });
});

test('long descriptions stop at 3 lines and cards in a row line up', async ({ page }, info) => {
  test.skip(info.project.name === 'phone-360', 'phones show a compact card without the description');
  const description = cards(page).first().locator('p.md\\:line-clamp-3');
  const { height, lineHeight } = await description.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(el).lineHeight),
  }));
  expect(height).toBeLessThanOrEqual(lineHeight * 3 + 1);

  const heights = await Promise.all([0, 1].map(async (i) => (await cards(page).nth(i).boundingBox())!.height));
  expect(Math.abs(heights[0] - heights[1])).toBeLessThanOrEqual(1);
});

test('buttons are big enough to tap (44px)', async ({ page }) => {
  const card = cards(page).first();
  for (const name of [/to shortlist$/, /^Compare$|^Added to compare$/, /^View profile of /]) {
    const box = (await card.getByRole('button', { name }).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
});

test('keyboard users can open a profile from the school name', async ({ page }) => {
  const nameButton = cards(page).first().locator('h3 button');
  await nameButton.focus();
  await expect(nameButton).toBeFocused();
  expect(await nameButton.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe('none');
  const name = (await nameButton.textContent())!.trim();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toContainText(name);
});

test('compare and shortlist toggle without opening the profile', async ({ page }) => {
  const card = cards(page).first();
  await card.getByRole('button', { name: 'Compare' }).click();
  await expect(card.getByRole('button', { name: 'Added to compare' })).toHaveAttribute('aria-pressed', 'true');
  const save = card.getByRole('button', { name: /to shortlist$/ });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('has no accessibility violations (WCAG 2.2 AA)', async ({ page }) => {
  await cards(page).first().scrollIntoViewIfNeeded();
  const results = await new AxeBuilder({ page })
    .include('article')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
});
