/* The built site opened straight from the folder, with no server. */
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, shell, test } from './fixtures.ts';

const file = (p: string): string => pathToFileURL(join(resolve('dist'), p)).href;

test('opens from a folder: the pages draw, the links work, and no app is offered', async ({ page }) => {
  await page.goto(file('index.html'));
  await expect(shell(page).locator('.bar')).toBeVisible();
  await expect(page.locator('.lang-card')).toHaveCount(2);
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
  await page.locator('.lang-card h3 a').first().click();
  await expect(page.locator('.card.topic')).toHaveCount(4);
  await expect(page.locator('a.card.topic h3')).toHaveText(['Tenses', 'Prepositions', 'Quantity', 'Conjunctions']);
  await page.locator('a.card.topic').first().click();
  await expect(page.locator('#tense-root article.card')).toHaveCount(12);
  await expect(shell(page).locator('.toc a')).toHaveCount(16);
  await shell(page).locator('.brand').click();
  await expect(page.locator('.lang-card')).toHaveCount(2);
  expect(page.url()).toBe(file('index.html'));
});

test('remembers the theme from a folder too, where the browser allows it', async ({ page }) => {
  await page.goto(file('english/tenses.html'));
  await shell(page).locator('.bar button[aria-label^="Theme"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.goto(file('index.html'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
