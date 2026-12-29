import { PlannerCity } from '../types/planner';

export interface GeocodedPlace {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  airportCode: string;
  regionLabel: string;
  displayLabel: string;
  lat: number;
  lng: number;
  source: 'nominatim' | 'local';
}

interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  hamlet?: string;
  suburb?: string;
  county?: string;
  state_district?: string;
  state?: string;
  region?: string;
  country?: string;
  country_code?: string;
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  address?: NominatimAddress;
}

const searchCache = new Map<string, GeocodedPlace[]>();

function makeCode(city: string, countryCode: string): string {
  const letters = city.replace(/[^a-zA-Z]/g, '').toUpperCase();
  if (letters.length >= 3) return letters.slice(0, 3);
  return `${letters}${countryCode}`.slice(0, 3).toUpperCase() || 'LOC';
}

function estimateBaseDailyCostUSD(countryCode: string): number {
  const highCost = new Set(['CH', 'NO', 'IS', 'US', 'AU', 'GB', 'SG', 'DK', 'SE', 'NL', 'FR', 'DE', 'AT', 'JP', 'CA', 'NZ', 'AE', 'QA', 'KW', 'IL', 'IE', 'FI', 'BE', 'LU']);
  const midCost = new Set(['IT', 'ES', 'PT', 'GR', 'KR', 'TW', 'HK', 'CZ', 'PL', 'HR', 'HU', 'TR', 'BR', 'MX', 'AR', 'CL', 'SA', 'OM', 'BH', 'CR', 'ZA', 'MY', 'CN']);
  if (highCost.has(countryCode)) return 185;
  if (midCost.has(countryCode)) return 120;
  return 72;
}

function normalizeNominatimItem(item: NominatimItem): GeocodedPlace | null {
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }

  const addr = item.address || {};
  const countryCode = (addr.country_code || '').toUpperCase();
  const country = (addr.country || '').trim();
  const rawCity =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.municipality ||
    addr.hamlet ||
    addr.state_district ||
    addr.county ||
    addr.state ||
    item.name ||
    (item.display_name ? item.display_name.split(',')[0] : '');

  const city = rawCity.trim();
  if (!city || !country) return null;

  const regionLabel =
    addr.state && addr.state !== city
      ? `${addr.state}, ${country}`
      : country;

  const idSlug = `${city}-${countryCode}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    id: `osm_${idSlug}_${item.place_id}`,
    city,
    country,
    countryCode: countryCode || 'XX',
    airportCode: makeCode(city, countryCode),
    regionLabel,
    displayLabel: `${city}, ${country}`,
    lat,
    lng,
    source: 'nominatim',
  };
}

/**
 * Searches ANY city, town, or country worldwide via the free, no-key
 * OpenStreetMap Nominatim API. Falls back cleanly to matching local hubs.
 */
export async function searchLocationsWorldwide(
  query: string,
  options: {
    countryCodeFilter?: string;
    localFallback: PlannerCity[];
    signal?: AbortSignal;
  }
): Promise<GeocodedPlace[]> {
  const cleanQuery = query.replace(/\s+/g, ' ').trim().slice(0, 100);
  const ccFilter = (options.countryCodeFilter || '').toUpperCase();

  const localMatches: GeocodedPlace[] = options.localFallback
    .filter((c) => {
      if (ccFilter && c.countryCode.toUpperCase() !== ccFilter) return false;
      if (!cleanQuery) return true;
      const q = cleanQuery.toLowerCase();
      return (
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.airportCode.toLowerCase().includes(q) ||
        c.regionLabel.toLowerCase().includes(q)
      );
    })
    .slice(0, 8)
    .map((c) => ({
      id: c.id,
      city: c.city,
      country: c.country,
      countryCode: c.countryCode,
      airportCode: c.airportCode,
      regionLabel: c.regionLabel,
      displayLabel: `${c.city}, ${c.country}`,
      lat: c.lat,
      lng: c.lng,
      source: 'local',
    }));

  if (cleanQuery.length < 2) {
    return localMatches;
  }

  const cacheKey = `${cleanQuery.toLowerCase()}|${ccFilter || 'ALL'}`;
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const endpoint = new URL('https://nominatim.openstreetmap.org/search');
    endpoint.searchParams.set('format', 'json');
    endpoint.searchParams.set('addressdetails', '1');
    endpoint.searchParams.set('limit', '8');
    endpoint.searchParams.set('accept-language', 'en');
    endpoint.searchParams.set('q', cleanQuery);
    if (ccFilter && /^[A-Z]{2}$/.test(ccFilter)) {
      endpoint.searchParams.set('countrycodes', ccFilter.toLowerCase());
    }

    const res = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: options.signal,
    });

    if (!res.ok) {
      return localMatches;
    }

    const data = (await res.json()) as unknown;
    if (!Array.isArray(data)) {
      return localMatches;
    }

    const dedupe = new Set<string>();
    const results: GeocodedPlace[] = [];

    // Keep exact/strong local hub matches first (preserves curated airport codes & rich tips)
    for (const loc of localMatches) {
      const k = `${loc.city.toLowerCase()}|${loc.countryCode}`;
      if (!dedupe.has(k)) {
        dedupe.add(k);
        results.push(loc);
      }
    }

    for (const raw of data) {
      const normalized = normalizeNominatimItem(raw as NominatimItem);
      if (!normalized) continue;
      if (ccFilter && normalized.countryCode !== ccFilter) continue;
      const k = `${normalized.city.toLowerCase()}|${normalized.countryCode}`;
      if (dedupe.has(k)) continue;
      dedupe.add(k);
      results.push(normalized);
      if (results.length >= 8) break;
    }

    const finalResults = results.length > 0 ? results : localMatches;
    searchCache.set(cacheKey, finalResults);
    return finalResults;
  } catch {
    return localMatches;
  }
}

/**
 * Converts any geocoded worldwide city/town into a complete PlannerCity so
 * the dotted map arc, Leaflet route map, Unsplash proxy, and itinerary builder
 * all work identically for any destination on Earth.
 */
export function buildPlannerCityFromPlace(place: GeocodedPlace): PlannerCity {
  return {
    id: place.id,
    city: place.city,
    country: place.country,
    countryCode: place.countryCode,
    airportCode: place.airportCode,
    lat: place.lat,
    lng: place.lng,
    heroImage: '',
    heroImageQuery: `${place.city} ${place.country} travel landmark scenic`,
    galleryImages: [],
    galleryQueries: [
      `${place.city} ${place.country} architecture street`,
      `${place.city} ${place.country} local food cafe`,
      `${place.city} ${place.country} sunset nature view`,
    ],
    regionLabel: place.regionLabel || place.country,
    tagline: `Curated routes, neighborhood cafés, and scenic discoveries across ${place.city}, ${place.country}.`,
    rating: 4.8,
    nearbyCities: [
      `Central ${place.city}`,
      `${place.city} Old Quarter`,
      `${place.city} Lookout`,
    ],
    baseDailyCostUSD: estimateBaseDailyCostUSD(place.countryCode),
    highlights: [
      `${place.city} Heritage Walk`,
      `Local Market & Tasting`,
      `Golden Hour Viewpoint`,
    ],
    tips: [
      `Start major outdoor sightseeing in ${place.city} early morning for calmer streets and soft light.`,
      `Keep local currency or a contactless travel card ready for cafés, markets, and transit.`,
      `Check seasonal weather and regional public holidays in ${place.country} before booking day trips.`,
    ],
  };
}
