export const BASE_URL = 'https://blog.agibank.com.br';

export const SEARCH_TERMS = {
  VALID_WITH_RESULTS: 'empréstimo',
  NO_RESULTS: 'xkqzwvmbnplrtsdfjgh',
  SINGLE_WORD: 'pix',
  MULTI_WORD: 'empréstimo consignado',
} as const;

export const SEARCH_PAGE_URL_PATTERN = '/?s=';

export const TIMEOUTS = {
  NETWORK_IDLE: 5_000,
} as const;

export const ARIA_LABELS = {
  SEARCH_BUTTON: 'Pesquisar',
  SEARCH_INPUT: 'Pesquisar por:',
} as const;
