/* What every browser test shares: a page that fails its test on a console
   error, a failed request, any request to another host or anything the
   content security policy blocks. */
import { expect, test as base, type Locator, type Page } from '@playwright/test';

export const PAGES = ['index.html', 'english/index.html', 'arabic/index.html', 'english/tenses.html'] as const;
export const TOPIC = 'english/tenses.html';

export interface Watch {
  errors: string[];
  outside: string[];
  failed: string[];
}

export const test = base.extend<{ watch: Watch }>({
  watch: [async ({ page, baseURL }, use) => {
    const w: Watch = { errors: [], outside: [], failed: [] };
    const origin = new URL(baseURL ?? 'http://127.0.0.1/').origin;
    page.on('console', m => { if (m.type() === 'error') w.errors.push(m.text()); });
    page.on('pageerror', e => w.errors.push(String(e)));
    page.on('request', r => {
      const u = r.url();
      if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('file:') && !u.startsWith('blob:')) w.outside.push(u);
    });
    page.on('response', r => { if (r.status() >= 400) w.failed.push(`${r.status()} ${r.url()}`); });
    /* every engine reports what the policy blocks as an event; not every one logs it */
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', e => {
        console.error(`blocked by the content security policy: ${e.effectiveDirective} ${e.blockedURI}`);
      });
    });
    await use(w);
    expect(w.errors, 'console errors').toEqual([]);
    expect(w.outside, 'requests to another host').toEqual([]);
    expect(w.failed, 'failed requests').toEqual([]);
  }, { auto: true }],
});

export { expect };

/** Everything the shell draws is inside this element's shadow root; locators pierce it. */
export const shell = (page: Page): Locator => page.locator('#vg-shell');

export const leftButton = (page: Page): Locator => shell(page).locator('.bar [aria-controls="left"]');
export const rightButton = (page: Page): Locator => shell(page).locator('.bar [aria-controls="right"]');
export const gear = (page: Page): Locator => shell(page).locator('.bar [aria-controls="settings"]');
export const settings = (page: Page): Locator => shell(page).locator('#settings');

/** A choice in one of the groups of settings. */
export async function choose(page: Page, group: string, name: string): Promise<void> {
  if (await settings(page).isHidden()) await gear(page).click();
  await settings(page).getByRole('group', { name: group }).getByRole('button', { name, exact: true }).click();
}

/** The colour tones settings offer, Plain aside. */
export const TONES = ['Aurora', 'Slate teal', 'Nordic night', 'Ember', 'Forest', 'Graphite'] as const;

export interface ToneLook {
  /** The background images of the bar and the two panes; 'missing' for an absent element. */
  bar: string;
  left: string;
  right: string;
  /** The page's own background colour, which no tone may touch. */
  page: string;
  /** The colour of the site's name in the bar. */
  brand: string;
}

/** What a tone may and may not change, read in one call to the browser. */
export const toneLook = (page: Page): Promise<ToneLook> => page.evaluate(() => {
  const root = document.getElementById('vg-shell')?.shadowRoot;
  const style = (sel: string): CSSStyleDeclaration | null => {
    const el = root?.querySelector(sel);
    return el ? getComputedStyle(el) : null;
  };
  return {
    bar: style('.bar')?.backgroundImage ?? 'missing',
    left: style('.left')?.backgroundImage ?? 'missing',
    right: style('.right')?.backgroundImage ?? 'missing',
    page: getComputedStyle(document.body).backgroundColor,
    brand: style('.brand')?.color ?? 'missing',
  };
});

export const bodyMargins =(page: Page): Promise<string[]> => page.evaluate(() => {
  const cs = getComputedStyle(document.body);
  return [cs.marginTop, cs.marginRight, cs.marginLeft];
});

export const scrollsSideways = (page: Page): Promise<boolean> =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

/** Opens a page and waits until the shell is drawn. */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(shell(page).locator('.bar')).toBeVisible();
}
