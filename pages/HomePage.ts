import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get searchInput(): Locator {
    return this.page.locator('#search-field');
  }

  get searchForm(): Locator {
    return this.page.locator('form.search-form, form[role="search"]').first();
  }

  async openSearch(): Promise<void> {
    const candidateToggles: Locator[] = [
      this.page.getByRole('button', { name: /pesquisar/i }).first(),
      this.page.locator('button:has-text("Pesquisar")').first(),
      this.page.locator('[aria-label*="Pesquisar" i], [title*="Pesquisar" i]').first(),
      this.page.locator('.ast-search-icon, .ast-search-menu-icon, .search-toggle, .nav-search').first(),
    ];

    for (const toggle of candidateToggles) {
      try {
        if (await toggle.isVisible().catch(() => false)) {
          await toggle.click({ timeout: 2_000 });
          break;
        }
      } catch {
      }
    }

    if (!(await this.searchInput.isVisible().catch(() => false))) {
      await this.page.evaluate(() => {
        const selectors = [
          '[aria-label*="Pesquisar" i]',
          '[title*="Pesquisar" i]',
          '.ast-search-icon',
          '.ast-search-menu-icon',
          '.search-toggle',
          '.search-icon',
          '[class*="search-toggle"]',
          '[class*="search-icon"]',
          'a[href="#search"]',
          '.nav-search',
          '[data-toggle="search"]',
          'a.search',
        ];
        for (const sel of selectors) {
          const el = ((globalThis as any).document?.querySelector(sel) as any) ?? null;
          if (el) {
            el.click();
            return;
          }
        }
        const allEls = Array.from(
          ((globalThis as any).document?.querySelectorAll(
            'button, a, [role="button"], [class*="search"]'
          ) as any) ?? []
        ) as any[];
        for (const el of allEls) {
          const text = (el.textContent || '').trim().toLowerCase();
          if (text.includes('pesquisar') && el.tagName !== 'INPUT' && el.tagName !== 'FORM') {
            el.click();
            return;
          }
        }
      });
    }

    await this.searchInput.waitFor({ state: 'visible', timeout: 12_000 });
  }

  async fillSearchInput(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async submitSearch(): Promise<void> {
    await Promise.all([
      this.page.waitForURL(/[?&]s=/, { timeout: 15_000 }),
      this.searchInput.press('Enter'),
    ]);
  }

  async search(term: string): Promise<void> {
    await this.openSearch();
    await this.fillSearchInput(term);
    await this.submitSearch();
  }

  async searchViaUrl(term: string): Promise<void> {
    const encoded = encodeURIComponent(term);
    await this.page.goto(`/?s=${encoded}`);
    await this.page.waitForLoadState('domcontentloaded');
  }
}
