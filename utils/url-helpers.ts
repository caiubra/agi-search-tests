import { BASE_URL, SEARCH_PAGE_URL_PATTERN } from './constants';

export function buildSearchUrl(term: string): string {
  const encoded = encodeURIComponent(term);
  return `${BASE_URL}/${SEARCH_PAGE_URL_PATTERN}${encoded}`;
}

export function isSearchResultsUrl(url: string): boolean {
  return url.includes(SEARCH_PAGE_URL_PATTERN);
}

export function extractSearchTermFromUrl(url: string): string | null {
  const match = url.match(/[?&]s=([^&]+)/);
  if (!match) return null;
  return decodeURIComponent(match[1].replace(/\+/g, ' '));
}
