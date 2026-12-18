import { expect, test } from '@playwright/test';
import {
  collectConsoleErrors,
  expectNoHorizontalOverflow,
  scrollThrough,
  seedPrefs,
  seriousA11yViolations,
  smallTapTargets,
  type Lang,
  type Theme,
} from './helpers';

const THEMES: Theme[] = ['dark', 'light'];
const LANGS: Lang[] = ['en', 'es'];
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'estimate', path: '/estimate' },
  // A saved Spanish choice sends this to /es/servicios/azulejo.
  { name: 'service', path: '/services/tile' },
  // The longest legal page; a saved Spanish choice sends it to the "not translated yet" page.
  { name: 'privacy', path: '/privacy' },
] as const;

for (const theme of THEMES) {
  for (const lang of LANGS) {
    for (const target of PAGES) {
      test(`${target.name} · ${theme} · ${lang}`, async ({ page }, testInfo) => {
        const errors = collectConsoleErrors(page);
        await seedPrefs(page, { theme, lang });
        await page.goto(target.path);
        await expect(page.locator('html')).toHaveAttribute('data-color-scheme', theme);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await scrollThrough(page);

        await page.screenshot({
          path: `test-results/visual/${testInfo.project.name}-${target.name}-${theme}-${lang}.png`,
          fullPage: true,
        });

        await expectNoHorizontalOverflow(page);
        expect(await smallTapTargets(page), 'tap targets smaller than 44px').toEqual([]);
        expect(await seriousA11yViolations(page), 'axe serious/critical violations').toEqual([]);
        expect(errors, 'console errors').toEqual([]);
      });
    }
  }
}
