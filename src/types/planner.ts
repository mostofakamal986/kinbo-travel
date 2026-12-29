export type TripScope = 'international' | 'domestic';
export type TripDirection = 'round-trip' | 'one-way';
export type BudgetLevel = 'Budget' | 'Moderate' | 'Luxury';
export type ActivityTag =
  | 'Hiking'
  | 'Culture'
  | 'Food'
  | 'Nature'
  | 'Shopping'
  | 'Beaches';

export interface PlannerCity {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  airportCode: string;
  lat: number;
  lng: number;
  heroImage: string;
  heroImageQuery: string;
  galleryImages: string[];
  galleryQueries: string[];
  regionLabel: string;
  tagline: string;
  rating: number;
  nearbyCities: string[];
  baseDailyCostUSD: number;
  highlights: string[];
  tips: string[];
}

export interface PlannerConfig {
  scope: TripScope;
  direction: TripDirection;
  fromCityId: string;
  toCityId: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number;
  travelers: number;
  budgetLevel: BudgetLevel;
  activities: ActivityTag[];
}

export interface ItineraryActivity {
  id: string;
  time: string;
  title: string;
  description: string;
  locationName: string;
  estimatedCostUSD: number;
  category: ActivityTag | 'Transit' | 'Stay';
  thumbnailUrl: string;
  imageQuery: string;
  lat: number;
  lng: number;
}

export interface ItineraryDay {
  day: number;
  dateLabel: string;
  title: string;
  area: string;
  activities: ItineraryActivity[];
}

export interface BudgetBreakdown {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  miscellaneous: number;
  total: number;
}

export interface HotelSuggestion {
  id: string;
  name: string;
  neighborhood: string;
  tier: 'Boutique' | 'Comfort' | 'Luxury' | 'Value';
  rating: number;
  nightlyRateUSD: number;
  imageUrl: string;
  imageQuery: string;
  perk: string;
}

export interface MapPinStop {
  order: number;
  day: number;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
}

export interface GeneratedTrip {
  id: string;
  title: string;
  config: PlannerConfig;
  fromCity: PlannerCity;
  toCity: PlannerCity;
  rating: number;
  heroImage: string;
  heroImageQuery: string;
  summary: string;
  stopCities: string[];
  days: ItineraryDay[];
  budget: BudgetBreakdown;
  hotels: HotelSuggestion[];
  tips: string[];
  mapStops: MapPinStop[];
  createdAt: string;
}
