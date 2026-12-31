/* Automated accessibility rules (axe-core, WCAG 2.1 A and AA) on every page,
   in both themes, on a tone, with settings open and with a drawer open; and the
   colours of the drawings where the computer is set to high contrast.
   It finds what a machine can find: names, roles, contrast, structure. It does
   not replace a pass with a keyboard and a screen reader (1.4). */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { contrast, type Rgb } from '../helpers/colour.ts';
import { PAGES, TONES, TOPIC, choose, expect, gear, leftButton, open, settings, test } from './fixtures.ts';

/* axe reads every node of a page, and the tenses page has some fifty drawings:
   under the whole suite one check took 18 to 23 s in Firefox and WebKit, near
   the 30 s default (0.35). The work is the point, so it gets the time. */
test.describe.configure({ timeout: 60_000 });

/** An opaque colour as a browser computes it. */
function rgb(text: string): Rgb {
  const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(text);
  if (!m) throw new Error(`not an opaque colour: ${text}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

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

for (const path of PAGES.filter(p => !p.endsWith('index.html'))) {
  test(`${path}: a struck example says to a screen reader that it is wrong`, async ({ page }, info) => {
    await open(page, path);
    const said = await page.locator('s').evaluateAll(els => els.filter(e => e.checkVisibility()).map(e => getComputedStyle(e, '::before').content));
    expect(said.length).toBeGreaterThan(5);
    expect(new Set(said)).toEqual(new Set(['"" / "wrong: "']));
    if (info.project.name !== 'chromium') return;
    /* and it reaches what the browser hands to a screen reader, which only Chromium shows a test */
    const tree = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree');
    expect(tree.nodes.filter(n => !n.ignored && n.role?.value === 'StaticText' && n.name?.value === 'wrong: ')).toHaveLength(said.length);
  });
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

/* In contrast mode the browser paints text and grounds in the computer's own colours and leaves a
   drawing as it is, so a drawing must suit the computer's ground whatever theme was chosen here. */
for (const path of PAGES.filter(p => !p.endsWith('index.html'))) {
  for (const [ground, chosen] of [['dark', 'light'], ['light', 'dark'], ['dark', undefined], ['light', undefined]] as const) {
    test(`${path} in contrast mode, a ${ground} ground, ${chosen ?? 'no'} theme chosen: the drawings stand out`, async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'Safari has no contrast mode of this kind');
      test.skip(browserName === 'firefox' && ground === 'dark', 'Playwright\'s Firefox says dark here and keeps a white ground, on an empty page too (seen 2026-12-31)');
      await page.emulateMedia({ colorScheme: ground, forcedColors: 'active' });
      await open(page, path);
      const seen = await page.evaluate(theme => {
        const root = document.documentElement;
        if (theme) root.dataset.theme = theme;
        const probe = document.body.appendChild(document.createElement('p'));
        probe.style.setProperty('forced-color-adjust', 'none');
        const read = (colour: string): string => { probe.style.color = colour; return getComputedStyle(probe).color; };
        const marks = ['--ink', '--ink-2', '--thing', '--past', '--present', '--future'].map(n => [n, read(`var(${n})`)] as const);
        return { ground: read('Canvas'), marks };
      }, chosen);
      for (const [name, colour] of seen.marks) expect(contrast(rgb(colour), rgb(seen.ground)), `${name}, ${colour} on ${seen.ground}`).toBeGreaterThanOrEqual(name.startsWith('--ink') ? 4.5 : 3);
    });
  }
}
