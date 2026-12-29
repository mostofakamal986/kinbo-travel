import { getCurrencyMeta, WORLD_CURRENCIES } from '../data/currencies';
import { CurrencyCode } from '../types/travel';

export type ExchangeRateMap = Record<string, number>;

export const STATIC_FALLBACK_RATES: ExchangeRateMap = WORLD_CURRENCIES.reduce(
  (acc, item) => {
    acc[item.code] = item.rateFromUSD;
    return acc;
  },
  {} as ExchangeRateMap
);

const RATES_CACHE_KEY = 'kinbo_travel_er_api_rates_v1';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

// Module-level active rates so formatCurrency / helpers always reflect live ExchangeRate-API rates
let activeRates: ExchangeRateMap = { ...STATIC_FALLBACK_RATES };

export function setActiveExchangeRates(rates: ExchangeRateMap) {
  activeRates = { ...STATIC_FALLBACK_RATES, ...rates, USD: 1 };
}

export function getActiveExchangeRates(): ExchangeRateMap {
  return activeRates;
}

export interface LiveRatesResult {
  rates: ExchangeRateMap;
  source: 'live' | 'cache' | 'fallback';
}

interface StoredRatesCache {
  fetchedAt: number;
  rates: ExchangeRateMap;
}

function readCachedRates(): StoredRatesCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredRatesCache;
    if (!parsed?.rates || typeof parsed.fetchedAt !== 'number') return null;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedRates(rates: ExchangeRateMap) {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredRatesCache = {
      fetchedAt: Date.now(),
      rates,
    };
    window.localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches live USD exchange rates for ALL 160+ world currencies from
 * the free, no-key ExchangeRate-API endpoint (https://open.er-api.com/v6/latest/USD)
 * with 6-hour localStorage caching and static fallback rates.
 */
export async function fetchAllExchangeRates(): Promise<LiveRatesResult> {
  const cached = readCachedRates();
  if (cached && Object.keys(cached.rates).length > 50) {
    const merged: ExchangeRateMap = {
      ...STATIC_FALLBACK_RATES,
      ...cached.rates,
      USD: 1,
    };
    setActiveExchangeRates(merged);
    return { rates: merged, source: 'cache' };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
    });
    if (!res.ok) throw new Error('ExchangeRate-API request failed');

    const data = (await res.json()) as {
      result?: string;
      rates?: Record<string, number>;
    };

    if (!data?.rates || typeof data.rates !== 'object') {
      throw new Error('Missing rates payload');
    }

    const sanitized: ExchangeRateMap = { ...STATIC_FALLBACK_RATES };
    for (const [code, val] of Object.entries(data.rates)) {
      if (
        typeof code === 'string' &&
        /^[A-Z]{3}$/.test(code) &&
        typeof val === 'number' &&
        Number.isFinite(val) &&
        val > 0
      ) {
        sanitized[code] = val;
      }
    }
    sanitized.USD = 1;

    setActiveExchangeRates(sanitized);
    writeCachedRates(sanitized);

    return { rates: sanitized, source: 'live' };
  } catch {
    setActiveExchangeRates(STATIC_FALLBACK_RATES);
    return {
      rates: { ...STATIC_FALLBACK_RATES },
      source: 'fallback',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function formatMoneyWithRates(
  amountUSD: number,
  currencyCode: CurrencyCode,
  rates: ExchangeRateMap = activeRates,
  options?: { roundWhole?: boolean }
): string {
  const code = (currencyCode || 'USD').toUpperCase();
  const meta = getCurrencyMeta(code);
  const rate = rates[code] ?? activeRates[code] ?? meta.rateFromUSD;
  const converted = amountUSD * rate;
  const decimals = options?.roundWhole
    ? 0
    : converted >= 1000 && meta.decimals > 0
    ? 0
    : meta.decimals;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(converted);
  return `${meta.symbol}${formatted}`;
}
