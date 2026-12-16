import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export type Theme = 'dark' | 'light';
export type Lang = 'en' | 'es';

/** Seed preferences before any page script runs (same keys the app uses). */
export const seedPrefs = async (page: Page, prefs: { theme?: Theme; lang?: Lang }): Promise<void> => {
  await page.addInitScript((p) => {
    if (p.theme) window.localStorage.setItem('aac-mode', p.theme);
    if (p.lang) window.localStorage.setItem('aac-lang', p.lang);
  }, prefs);
};

/** Scroll the whole page so scroll-reveal content and lazy images are rendered before a screenshot. */
export const scrollThrough = async (page: Page): Promise<void> => {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(700); // let reveal transitions finish
};

export const expectNoHorizontalOverflow = async (page: Page): Promise<void> => {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const offenders = [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.right > doc.clientWidth + 1 && getComputedStyle(el).position !== 'fixed';
      })
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 60)}`);
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, offenders };
  });
  expect(overflow.scrollWidth, `horizontal overflow from: ${overflow.offenders.join(', ')}`).toBeLessThanOrEqual(overflow.clientWidth);
};

/** Every visible interactive control should be at least 44×44 CSS px (WCAG 2.5.5 AAA). */
export const smallTapTargets = async (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const selector = 'a[href], button, input:not([type=hidden]), textarea, [role=radio], [role=checkbox], [role=button]';
    return [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => {
        if (el.closest('[aria-hidden="true"]') || el.closest('iframe')) return false;
        const style = getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') return false;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        if (rect.bottom + window.scrollY < 0) return false; // off-screen skip link
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return false; // sized by their field wrapper
        return rect.width < 44 || rect.height < 44;
      })
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()} "${(el.textContent ?? el.getAttribute('aria-label') ?? '').trim().slice(0, 30)}" ${Math.round(rect.width)}×${Math.round(rect.height)}`;
      });
  });

export const seriousA11yViolations = async (page: Page): Promise<string[]> => {
  const results = await new AxeBuilder({ page }).exclude('iframe').analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};

export const collectConsoleErrors = (page: Page): string[] => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
};
