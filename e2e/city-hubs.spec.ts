import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const section = (page: Page) => page.locator('#cities');
const cards = (page: Page) => section(page).getByRole('list', { name: 'Cities with top schools' }).getByRole('link');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await section(page).scrollIntoViewIfNeeded();
});

test('shows all 8 city cards and no sideways page scroll', async ({ page }, info) => {
  await expect(cards(page)).toHaveCount(8);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // Photos load lazily: bring each into view and wait for it before taking the screenshot.
  const imgs = section(page).locator('ul[aria-label="Cities with top schools"] img');
  for (let i = 0; i < (await imgs.count()); i++) {
    await imgs.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(() => imgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  }
  await section(page).getByRole('list', { name: 'Cities with top schools' }).evaluate((el) => el.scrollTo({ left: 0 }));
  await section(page).scrollIntoViewIfNeeded();
  await section(page).screenshot({ path: `test-results/screens/city-hubs-${info.project.name}.png` });
});

test('every city photo actually loads', async ({ page }) => {
  const imgs = section(page).locator('ul[aria-label="Cities with top schools"] img');
  const count = await imgs.count();
  for (let i = 0; i < count; i++) {
    await imgs.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(() => imgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  }
});

test('tapping a card opens that city in the schools list', async ({ page }) => {
  const jaipur = section(page).getByRole('link', { name: /^Jaipur / });
  await jaipur.scrollIntoViewIfNeeded();
  await jaipur.click();
  await expect(page).toHaveURL(/\/schools\?city=Jaipur$/);
});

test('layout matches the screen size', async ({ page }, info) => {
  const box = (name: string) => section(page).getByRole('link', { name: new RegExp(`^${name} `) }).boundingBox();
  const list = section(page).getByRole('list', { name: 'Cities with top schools' });

  if (info.project.name === 'phone-360') {
    // Swipe row: content wider than the screen, cards side by side
    const { scrollWidth, clientWidth } = await list.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
    expect(scrollWidth).toBeGreaterThan(clientWidth);
    const [a, b] = [await box('Mumbai'), await box('Bengaluru')];
    expect(Math.round(a!.y)).toBe(Math.round(b!.y));
    // Next card peeks in so people know they can swipe
    expect(b!.x).toBeLessThan(360);
  } else if (info.project.name === 'desktop-1440') {
    const [mumbai, bengaluru, jaipur] = [await box('Mumbai'), await box('Bengaluru'), await box('Jaipur')];
    expect(mumbai!.height).toBeGreaterThan(jaipur!.height * 1.8);
    expect(bengaluru!.width).toBeGreaterThan(jaipur!.width * 1.8);
  } else {
    const [mumbai, bengaluru, jaipur, nashik, dehradun] = await Promise.all(
      ['Mumbai', 'Bengaluru', 'Jaipur', 'Nashik', 'Dehradun'].map(box),
    );
    expect(mumbai!.width).toBeGreaterThan(jaipur!.width * 1.8);
    expect(bengaluru!.width).toBeGreaterThan(jaipur!.width * 1.8);
    // Last row is full: Dehradun has a neighbour, no empty gap
    expect(Math.round(dehradun!.y)).toBe(Math.round(nashik!.y));
  }
});

test('cards are reachable by keyboard with a visible focus outline', async ({ page }) => {
  const mumbai = section(page).getByRole('link', { name: /^Mumbai / });
  await section(page).getByRole('link', { name: /Explore All Cities/ }).focus();
  await page.keyboard.press('Tab');
  await expect(mumbai).toBeFocused();
  const outline = await mumbai.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test('respects reduced motion: no zoom on hover', async ({ page }, info) => {
  test.skip(info.project.name === 'phone-360', 'hover does not apply to touch screens');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const card = section(page).getByRole('link', { name: /^Jaipur / });
  await card.hover();
  const transform = await card.locator('img').evaluate((el) => getComputedStyle(el).transform);
  expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(transform);
});

test('photo credits open and link to each source', async ({ page }) => {
  await section(page).getByText('Photo credits').click();
  await expect(section(page).getByRole('link', { name: /^photo by / })).toHaveCount(8);
});

test('has no accessibility violations (WCAG 2.2 AA)', async ({ page }) => {
  await section(page).getByText('Photo credits').click();
  const results = await new AxeBuilder({ page })
    .include('#cities')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
});
