
import { test, expect } from '../fixtures/search-fixtures';
import { SEARCH_TERMS } from '../utils/constants';

test.describe('Search: unknown term shows empty state gracefully', () => {
  const noResultsTerm = SEARCH_TERMS.NO_RESULTS;

  test.beforeEach(async ({ searchResultsPage }) => {
    await searchResultsPage.navigateToSearchResults(noResultsTerm);
  });

  test('should land on search results URL even for a no-results term', async ({
    searchResultsPage,
  }) => {
    await searchResultsPage.assertIsSearchResultsPage();
    await searchResultsPage.assertUrlContainsTerm(noResultsTerm);
  });

  test('should return HTTP 200 (not 404) for a no-results search', async ({
    page,
  }) => {
    const response = await page.request.get(
      `https://blog.agibank.com.br/?s=${encodeURIComponent(noResultsTerm)}`
    );
    expect(response.ok()).toBe(true);
  });

  test('should render zero article cards for an unknown term', async ({
    searchResultsPage,
  }) => {
    const count = await searchResultsPage.resultItems.count();
    expect(count).toBe(0);
  });

  test('should display a no-results indicator on the page', async ({
    searchResultsPage,
    page,
  }) => {
    const hasContainer = await searchResultsPage.noResultsMessage
      .isVisible()
      .catch(() => false);

    if (hasContainer) {
      await expect(searchResultsPage.noResultsMessage).toBeVisible();
    } else {
      
      const bodyText = await page
        .locator('main#main, main, #main, #content, body')
        .first()
        .innerText();
      const lower = bodyText.toLowerCase();
      const hasText =
        lower.includes('nenhum') ||
        lower.includes('nada foi encontrado') ||
        lower.includes('nada encontrado') ||
        lower.includes('lamentamos') ||
        lower.includes('não encontr') ||
        lower.includes('nothing found') ||
        lower.includes('no results');

      expect(
        hasText,
        'Expected a "no results" message in the page content, but none was found'
      ).toBe(true);
    }
  });

  test('should offer a search form so the user can retry', async ({
    searchResultsPage,
    page,
  }) => {
    const hasInlineForm = await searchResultsPage.inlineSearchForm
      .isVisible()
      .catch(() => false);

    if (hasInlineForm) {
      await expect(searchResultsPage.inlineSearchForm).toBeVisible();
    } else {
      const anyForm = page.locator(
        'main form[role="search"], #main form[role="search"], form[role="search"]'
      ).first();
      await expect(anyForm).toBeVisible();
    }
  });

  test('retrying via URL with a valid term should return results', async ({
    searchResultsPage,
    page,
  }) => {
    const validTerm = encodeURIComponent(SEARCH_TERMS.VALID_WITH_RESULTS);
    await page.goto(`/?s=${validTerm}`);
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/[?&]s=/);
    await searchResultsPage.assertHasResults();
  });
});
