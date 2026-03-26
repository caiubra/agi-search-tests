import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { isSearchResultsUrl, extractSearchTermFromUrl } from '../utils/url-helpers';

export class SearchResultsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get resultItems(): Locator {
    return this.page.locator('article');
  }

  get resultTitles(): Locator {
    return this.page.locator('article h2 a, article h3 a');
  }

  get searchResultsHeading(): Locator {
    return this.page.locator('.page-title, h1.entry-title, .search-title, h1').first();
  }

  get noResultsMessage(): Locator {
    return this.page.locator(
      '.no-results, .nothing-found, section.no-results, .not-found, [class*="no-result"], [class*="nenhum"]'
    );
  }

  get pagination(): Locator {
    return this.page.locator('.pagination, nav.navigation');
  }

  get inlineSearchForm(): Locator {
    return this.page.locator(
      '.no-results form[role="search"], .nothing-found form[role="search"], .not-found form[role="search"], main form[role="search"], #main form[role="search"]'
    );
  }

  async assertIsSearchResultsPage(): Promise<void> {
    await expect(this.page).toHaveURL(/[?&]s=/);
  }

  async assertUrlContainsTerm(term: string): Promise<void> {
    const encodedTerm = encodeURIComponent(term).replace(/%20/g, '+');
    await expect(this.page).toHaveURL(new RegExp(`s=${encodedTerm}`, 'i'));
  }

  async assertHasResults(): Promise<void> {
    await expect
      .poll(async () => this.resultItems.count(), { timeout: 10_000 })
      .toBeGreaterThan(0);
    await expect(this.resultTitles.first()).toBeVisible();
  }

  async assertResultCountAtLeast(minimumCount: number): Promise<void> {
    await expect(this.resultItems).toHaveCount(
      await this.resultItems.count(),
    );
    const count = await this.resultItems.count();
    expect(count).toBeGreaterThanOrEqual(minimumCount);
  }

  async assertNoResults(): Promise<void> {
    await expect(this.noResultsMessage).toBeVisible();
  }

  async assertAllTitlesContainTerm(term: string): Promise<void> {
    const titles = await this.resultTitles.allTextContents();
    const lowerTerm = term.toLowerCase();
    for (const title of titles) {
      expect(title.toLowerCase()).toContain(lowerTerm);
    }
  }

  async navigateToSearchResults(term: string): Promise<void> {
    const encodedTerm = encodeURIComponent(term);
    await this.page.goto(`/?s=${encodedTerm}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getFirstResultTitle(): Promise<string> {
    return this.resultTitles.first().innerText();
  }

  async openFirstResult(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.resultTitles.first().click(),
    ]);
  }

  getSearchTermFromUrl(): string | null {
    return extractSearchTermFromUrl(this.page.url());
  }

  isOnSearchResultsPage(): boolean {
    return isSearchResultsUrl(this.page.url());
  }
}
