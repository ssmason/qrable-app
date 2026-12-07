import type { Me } from '@/api/types';

/** "€6.50" or "6.50 €" in the page's own currency style. */
export function money(price: string | null, currency?: Me['currency']): string {
  if (price === null || price === '') return '';
  const symbol = currency?.symbol ?? '';
  return currency?.position === 'after' ? `${price} ${symbol}` : `${symbol}${price}`;
}
