/* Automated accessibility rules (axe-core, WCAG 2.1 A and AA) on every page,
   in both themes, on a tone, with settings open and with a drawer open.
   It finds what a machine can find: names, roles, contrast, structure. It does
   not replace a pass with a keyboard and a screen reader (1.4). */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { PAGES, TONES, TOPIC, choose, expect, gear, leftButton, open, settings, test } from './fixtures.ts';

/* axe reads every node of a page, and the tenses page has some fifty drawings:
   under the whole suite one check took 18 to 23 s in Firefox and WebKit, near
   the 30 s default (0.35). The work is the point, so it gets the time. */
test.describe.configure({ timeout: 60_000 });

async function violations(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return result.violations.flatMap(v => v.nodes.map(n => `${v.id}: ${n.target.join(' ')}`));
}

for (const scheme of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`${path} in the ${scheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page, path);
      expect(await violations(page)).toEqual([]);
    });
  }
}

for (const tone of TONES) {
  test(`the chrome on the ${tone} tone, in the light theme`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'the tones are the same in every engine');
    await page.emulateMedia({ colorScheme: 'light' });
    await open(page, TOPIC);
    await choose(page, 'Colour tone', tone);
    await page.keyboard.press('Escape');
    const found = await new AxeBuilder({ page }).include('#vg-shell').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(found.violations.flatMap(v => v.nodes.map(n => `${v.id}: ${n.target.join(' ')}`))).toEqual([]);
  });
}

test('settings, open', async ({ page }) => {
  await open(page, TOPIC);
  await gear(page).click();
  await expect(settings(page)).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

test('the topics drawer, open', async ({ page }) => {
  const size = page.viewportSize();
  if (size && size.width >= 1280) await page.setViewportSize({ width: 820, height: 900 });
  await open(page, TOPIC);
  await leftButton(page).click();
  await expect(page.locator('#vg-shell')).toHaveAttribute('drawer', 'left');
  expect(await violations(page)).toEqual([]);
});

test('both panes compact', async ({ page }, info) => {
  test.skip(info.project.name === 'phone', 'panes are drawers on a phone');
  await open(page, TOPIC);
  await choose(page, 'Topics pane', 'Compact');
  await choose(page, 'On this page', 'Compact');
  await page.keyboard.press('Escape');
  expect(await violations(page)).toEqual([]);
});
