/* The English tenses page: what a reader does on it. */
import { TOPIC, expect, open, test } from './fixtures.ts';

test.beforeEach(async ({ page }) => { await open(page, TOPIC); });

test('shows twelve tenses in three groups of four', async ({ page }) => {
  await expect(page.locator('#tense-root .group')).toHaveCount(3);
  for (const time of ['past', 'present', 'future']) {
    await expect(page.locator(`#tense-root .group.t-${time} article.card`)).toHaveCount(4);
  }
  await expect(page.locator('#tense-root article.card h3, #tense-root article.card h4').first()).toBeVisible();
});

test('gives every timeline a description for a reader who cannot see it', async ({ page }) => {
  const labels = await page.locator('#tense-root article.card .tl').evaluateAll(els => els.map(e => [e.getAttribute('role'), e.getAttribute('aria-label') ?? '']));
  expect(labels).toHaveLength(12);
  for (const [role, label] of labels) {
    expect(role).toBe('img');
    expect(label).toMatch(/^Timeline for the .+ Starts: .+ Ends: .+/);
  }
});

test('filters by time, and "All" brings everything back', async ({ page }) => {
  const shown = (): Promise<number> => page.locator('#tense-root article.card:visible').count();
  for (const time of ['past', 'present', 'future']) {
    await page.locator(`.filters button[data-f="${time}"]`).click();
    await expect(page.locator(`.filters button[data-f="${time}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(await shown()).toBe(4);
    await expect(page.locator(`#tense-root .group.t-${time}`)).toBeVisible();
  }
  await page.locator('.filters button[data-f="all"]').click();
  expect(await shown()).toBe(12);
});

test('has three overviews, reached by tabs and by arrows', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#board .board-cell')).toHaveCount(12);
  await page.getByRole('button', { name: 'Next view' }).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#pat .pat-cell')).toHaveCount(12);
  await page.getByRole('button', { name: 'Previous view' }).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
});

test('an overview row leads to its tense', async ({ page }) => {
  await page.locator('#ov .ov-row[data-id="present-perfect"]').click();
  await expect(page).toHaveURL(/#present-perfect$/);
  await expect(page.locator('#present-perfect')).toBeInViewport();
});

test('redraws its timelines when the window changes size', async ({ page }) => {
  const width = (): Promise<number> => page.locator('#past-simple .tl svg').evaluate(s => s.getBoundingClientRect().width);
  const before = await width();
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect.poll(width).not.toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
});

test('reads in both themes: the ink changes with the paper', async ({ page }) => {
  const colours = (): Promise<string[]> => page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    return [cs.backgroundColor, cs.color];
  });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  const light = await colours();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  const dark = await colours();
  expect(light[0]).not.toBe(dark[0]);
  expect(light[1]).not.toBe(dark[1]);
});
