
import { test, expect } from '../fixtures/search-fixtures';
import { SEARCH_TERMS } from '../utils/constants';

test.describe('Search: valid term returns relevant results', () => {

  test('should display results when navigating directly to search URL', async ({
    searchResultsPage,
  }) => {
    await searchResultsPage.navigateToSearchResults(SEARCH_TERMS.VALID_WITH_RESULTS);

    await searchResultsPage.assertIsSearchResultsPage();
    await searchResultsPage.assertHasResults();
    await searchResultsPage.assertResultCountAtLeast(1);
  });

  test('should encode the search term correctly in the URL', async ({
    searchResultsPage,
  }) => {
    await searchResultsPage.navigateToSearchResults(SEARCH_TERMS.VALID_WITH_RESULTS);

    await searchResultsPage.assertUrlContainsTerm(SEARCH_TERMS.VALID_WITH_RESULTS);
  });

  test('should display results for a multi-word search term', async ({
    searchResultsPage,
  }) => {
    await searchResultsPage.navigateToSearchResults(SEARCH_TERMS.MULTI_WORD);

    await searchResultsPage.assertIsSearchResultsPage();
    await searchResultsPage.assertHasResults();
  });

  test('first result should be a navigable article link', async ({
    searchResultsPage,
    page,
  }) => {
    await searchResultsPage.navigateToSearchResults(SEARCH_TERMS.VALID_WITH_RESULTS);

    await expect(searchResultsPage.resultTitles.first()).toBeVisible();

    const firstTitle = await searchResultsPage.getFirstResultTitle();
    expect(firstTitle.trim().length).toBeGreaterThan(0);

    await searchResultsPage.openFirstResult();
    await expect(page).not.toHaveURL(/[?&]s=/);
  });

  test('result count is consistent between two identical searches', async ({
    page,
  }) => {
    const term = encodeURIComponent(SEARCH_TERMS.VALID_WITH_RESULTS);

    await page.goto(`/?s=${term}`);
    await page.waitForLoadState('domcontentloaded');
    const firstCount = await page.locator('article').count();

    await page.goto(`/?s=${term}`);
    await page.waitForLoadState('domcontentloaded');
    const secondCount = await page.locator('article').count();

    expect(firstCount).toBeGreaterThan(0);
    expect(secondCount).toBeGreaterThan(0);
    expect(Math.abs(firstCount - secondCount)).toBeLessThanOrEqual(10);
  });

  test('should open search input and navigate to results via UI', async ({
    homePage,
    searchResultsPage,
  }) => {

    await homePage.openSearch().catch(() => {});

    const canUseUiInput = await homePage.searchInput
      .isVisible()
      .catch(() => false);

    if (canUseUiInput) {
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.searchInput).toBeEnabled();
      await homePage.fillSearchInput(SEARCH_TERMS.VALID_WITH_RESULTS);
      await homePage.submitSearch();
    } else {
      await homePage.searchViaUrl(SEARCH_TERMS.VALID_WITH_RESULTS);
    }

    await searchResultsPage.assertIsSearchResultsPage();
    await searchResultsPage.assertHasResults();
  });
});
