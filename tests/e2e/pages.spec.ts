/* Every page, in every browser and at phone size: it opens, it is whole, it
   asks nothing of another host, and it does not scroll sideways. */
import { PAGES, TOPIC, expect, open, scrollsSideways, shell, test } from './fixtures.ts';

for (const path of PAGES) {
  test(`${path} opens with its shell, a heading and no sideways scroll`, async ({ page }) => {
    await open(page, path);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('#vg-shell')).toHaveCount(1);
    await expect(shell(page).locator('.brand')).toHaveText('Visual Grammar');
    expect(await scrollsSideways(page)).toBe(false);
    expect(await page.title()).not.toBe('');
  });
}

test('the home page states the aim, then lists the languages', async ({ page }) => {
  await open(page, 'index.html');
  await expect(page.locator('h1')).toHaveText('Grammar you can see');
  await expect(page.getByRole('heading', { name: 'Why pictures' })).toBeVisible();
  await expect(page.locator('.why')).toContainText('It is a reference, not a course.');
  await expect(page.locator('.lang-card')).toHaveCount(2);
  await expect(page.locator('.lang-card h3')).toHaveText(['English', 'العربية']);
  await expect(page.locator('.search')).toHaveCount(0);
  const why = await page.locator('.why').boundingBox();
  const cards = await page.locator('.lang-card').first().boundingBox();
  expect(why!.y).toBeLessThan(cards!.y);
});

test('a reader gets from the home page to a topic and back by links alone', async ({ page }) => {
  await open(page, 'index.html');
  await page.locator('.lang-card h3 a').first().click();
  await expect(page).toHaveURL(/english\/index\.html$/);
  await expect(page.locator('h1')).toHaveText('English');
  await expect(page.locator('.card.topic')).toHaveCount(4);
  await expect(page.locator('a.card.topic h3')).toHaveText(['Tenses', 'Prepositions', 'Quantity', 'Conjunctions']);
  await page.locator('a.card.topic').first().click();
  await expect(page).toHaveURL(/english\/tenses\.html$/);
  await expect(page.locator('#tense-root article.card')).toHaveCount(12);
  await shell(page).locator('.brand').click();
  await expect(page).toHaveURL(/index\.html$/);
  await expect(page.locator('.lang-card')).toHaveCount(2);
});

test('the Arabic page shows planned topics that lead nowhere', async ({ page }) => {
  await open(page, 'arabic/index.html');
  await expect(page.locator('h1')).toContainText('Arabic');
  await expect(page.locator('h1 .native')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('.card.topic.planned')).toHaveCount(4);
  await expect(page.locator('a.card.topic')).toHaveCount(0);
  await expect(page.locator('.card.topic h3 .native').first()).toHaveText('أزمنة الفعل');
});

test('the tenses page draws every timeline', async ({ page }) => {
  await open(page, TOPIC);
  const cards = page.locator('#tense-root article.card');
  await expect(cards).toHaveCount(12);
  await expect(page.locator('#tense-root article.card .tl svg')).toHaveCount(12);
  const sizes = await page.locator('#tense-root article.card .tl svg').evaluateAll(svgs =>
    svgs.map(s => { const r = s.getBoundingClientRect(); return r.width > 100 && r.height > 20; }));
  expect(sizes.every(Boolean)).toBe(true);
  await expect(page.locator('#ov .ov-row')).toHaveCount(12);
});

test('a page works with scripts turned off: it says where to go', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${baseURL ?? ''}index.html`);
  await expect(page.locator('noscript')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'English tenses' })).toBeVisible();
  await page.getByRole('link', { name: 'English tenses' }).click();
  await expect(page.locator('main h1')).toBeVisible();
  await context.close();
});
