export type CurrencyCode = string;

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  name: string;
  label: string;
  keywords: string;
  rateFromUSD: number;
  decimals: number;
}

export type DestinationCategory = 'All' | 'Nature' | 'Culture' | 'Alps' | 'Beaches';

export interface SampleDay {
  day: number;
  title: string;
  highlights: string[];
  stayArea: string;
}

export interface DestinationEscape {
  id: string;
  title: string;
  country: string;
  regionLabel: string;
  categories: Exclude<DestinationCategory, 'All'>[];
  durationDays: number;
  estimatedCostUSD: number;
  bestSeason: string;
  imageQuery: string;
  fallbackGradient: string;
  shortDescription: string;
  routeOrigin: string;
  flightEstimate: string;
  sampleDays: SampleDay[];
}

export interface HowItWorksStep {
  stepNumber: string;
  title: string;
  description: string;
  detail: string;
  icon: 'compass' | 'sparkles' | 'bookmark';
}

export interface CoinPricingTier {
  id: string;
  name: string;
  coins: number;
  priceUSD: number;
  isFree?: boolean;
  badge?: string;
  badgeVariant?: 'dark' | 'butter';
  discountLabel?: string;
  highlighted?: boolean;
  perks: string[];
  ctaLabel: string;
}

export type NavSectionId = 'home' | 'explore' | 'how-it-works' | 'pricing';
