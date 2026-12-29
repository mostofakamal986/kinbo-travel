import {
  ActivityTag,
  BudgetBreakdown,
  BudgetLevel,
  GeneratedTrip,
  HotelSuggestion,
  ItineraryActivity,
  ItineraryDay,
  MapPinStop,
  PlannerCity,
  PlannerConfig,
} from '../types/planner';
import { getCityById, HOTEL_IMAGE_QUERIES } from './plannerData';

const BUDGET_MULTIPLIER: Record<BudgetLevel, number> = {
  Budget: 0.72,
  Moderate: 1.0,
  Luxury: 1.55,
};

function addDays(isoDate: string, daysToAdd: number): Date {
  const base = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + daysToAdd);
    return fallback;
  }
  base.setDate(base.getDate() + daysToAdd);
  return base;
}

function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function estimateFlightUSD(from: PlannerCity, to: PlannerCity, roundTrip: boolean): number {
  const dLat = (to.lat - from.lat) * (Math.PI / 180);
  const dLng = (to.lng - from.lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const oneWay =
    from.countryCode === to.countryCode
      ? Math.max(48, Math.round(km * 0.14))
      : Math.max(195, Math.round(km * 0.082));

  return roundTrip ? Math.round(oneWay * 1.75) : oneWay;
}

const ACTIVITY_TEMPLATES: Record<
  ActivityTag,
  { time: string; title: (city: PlannerCity) => string; desc: (city: PlannerCity) => string; cost: number }
> = {
  Culture: {
    time: '09:30 AM',
    title: (c) => `${c.nearbyCities[0] || c.city} Heritage Walk`,
    desc: (c) =>
      `Begin the morning strolling historic lanes and architectural landmarks around ${c.regionLabel} before peak midday crowds.`,
    cost: 24,
  },
  Food: {
    time: '01:00 PM',
    title: (c) => `Seasonal Tasting Lunch in ${c.city}`,
    desc: (c) =>
      `Enjoy a relaxed local lunch pairing signature regional plates, artisan coffee, and market-fresh desserts.`,
    cost: 34,
  },
  Nature: {
    time: '03:30 PM',
    title: (c) => `Scenic Gardens & Waterline Loop`,
    desc: (c) =>
      `Unwind among leafy park trails, tranquil viewpoints, and golden-hour horizons just outside central ${c.city}.`,
    cost: 16,
  },
  Hiking: {
    time: '08:00 AM',
    title: (c) => `Panoramic Ridge & Trail Excursion`,
    desc: (c) =>
      `Set out early along an accessible scenic trail overlooking the wider landscape near ${c.nearbyCities[1] || c.city}.`,
    cost: 28,
  },
  Shopping: {
    time: '04:00 PM',
    title: (c) => `Independent Studios & Craft Quarter`,
    desc: (c) =>
      `Browse local ceramics, linen boutiques, bookshops, and small-batch souvenirs tucked into quiet side streets.`,
    cost: 42,
  },
  Beaches: {
    time: '04:15 PM',
    title: (c) => `Quiet Shoreline & Sunset Swim`,
    desc: (c) =>
      `Spend the late afternoon beside calm coastal waters with shaded seating, fresh juice, and open horizon views.`,
    cost: 20,
  },
};

export function generateTripPlan(
  config: PlannerConfig,
  overrides?: { fromCity?: PlannerCity; toCity?: PlannerCity }
): GeneratedTrip {
  const fromCity = overrides?.fromCity ?? getCityById(config.fromCityId);
  const toCity = overrides?.toCity ?? getCityById(config.toCityId);
  const mult = BUDGET_MULTIPLIER[config.budgetLevel];
  const selectedActivities: ActivityTag[] =
    config.activities.length > 0 ? config.activities : ['Culture', 'Food', 'Nature'];

  const isGermanyDefault = toCity.id === 'munich';
  const title = isGermanyDefault
    ? 'Germany Escape'
    : config.scope === 'domestic'
    ? `${toCity.city} Getaway`
    : `${toCity.city} Escape`;

  const stopOffsets: [number, number][] = [
    [0.0, 0.0],
    [0.018, 0.025],
    [-0.014, 0.032],
    [0.026, -0.022],
    [-0.021, -0.018],
    [0.011, 0.048],
    [-0.028, 0.014],
  ];

  const days: ItineraryDay[] = [];
  const mapStops: MapPinStop[] = [];
  let pinCounter = 1;

  for (let d = 0; d < config.durationDays; d++) {
    const dayDate = addDays(config.startDate, d);
    const areaName =
      toCity.nearbyCities[d % toCity.nearbyCities.length] || toCity.city;
    const [oLat, oLng] = stopOffsets[d % stopOffsets.length];
    const galleryQueries = toCity.galleryQueries;

    const activities: ItineraryActivity[] = [];

    if (d === 0) {
      activities.push({
        id: `d${d + 1}-a1`,
        time: '11:30 AM',
        title: `Arrive in ${toCity.city} (${toCity.airportCode}) & Check-In`,
        description: `Smooth transfer from ${fromCity.city} (${fromCity.airportCode}) to your stay in ${areaName}. Drop bags and freshen up before heading out.`,
        locationName: areaName,
        estimatedCostUSD: Math.round(28 * mult),
        category: 'Transit',
        thumbnailUrl: '',
        imageQuery: HOTEL_IMAGE_QUERIES[d % HOTEL_IMAGE_QUERIES.length],
        lat: toCity.lat + oLat,
        lng: toCity.lng + oLng,
      });

      const actTag = selectedActivities[0];
      const tpl = ACTIVITY_TEMPLATES[actTag];
      activities.push({
        id: `d${d + 1}-a2`,
        time: '03:00 PM',
        title: toCity.highlights[0] || tpl.title(toCity),
        description: tpl.desc(toCity),
        locationName: areaName,
        estimatedCostUSD: Math.round(tpl.cost * mult),
        category: actTag,
        thumbnailUrl: '',
        imageQuery: galleryQueries[0 % galleryQueries.length],
        lat: toCity.lat + oLat + 0.008,
        lng: toCity.lng + oLng + 0.006,
      });

      activities.push({
        id: `d${d + 1}-a3`,
        time: '07:30 PM',
        title: `Welcome Dinner in ${areaName}`,
        description: `Settle into the trip rhythm with a relaxed candlelit dinner featuring seasonal dishes from ${toCity.country}.`,
        locationName: areaName,
        estimatedCostUSD: Math.round(38 * mult),
        category: 'Food',
        thumbnailUrl: '',
        imageQuery: galleryQueries[1 % galleryQueries.length],
        lat: toCity.lat + oLat - 0.006,
        lng: toCity.lng + oLng + 0.011,
      });
    } else if (d === config.durationDays - 1) {
      activities.push({
        id: `d${d + 1}-a1`,
        time: '09:00 AM',
        title: `Slow Morning Coffee & Pastry Walk`,
        description: `Enjoy an unhurried farewell breakfast at a sunlit neighborhood bakery before packing.`,
        locationName: areaName,
        estimatedCostUSD: Math.round(18 * mult),
        category: 'Food',
        thumbnailUrl: '',
        imageQuery: galleryQueries[1 % galleryQueries.length],
        lat: toCity.lat + oLat + 0.004,
        lng: toCity.lng + oLng - 0.005,
      });

      const shoppingTag = selectedActivities.includes('Shopping')
        ? 'Shopping'
        : selectedActivities[d % selectedActivities.length];
      const tpl = ACTIVITY_TEMPLATES[shoppingTag];
      activities.push({
        id: `d${d + 1}-a2`,
        time: '11:30 AM',
        title: `Final Stroll & Keepsake Stop`,
        description: tpl.desc(toCity),
        locationName: toCity.city,
        estimatedCostUSD: Math.round(tpl.cost * mult),
        category: shoppingTag,
        thumbnailUrl: '',
        imageQuery: galleryQueries[2 % galleryQueries.length],
        lat: toCity.lat + oLat - 0.009,
        lng: toCity.lng + oLng + 0.007,
      });

      activities.push({
        id: `d${d + 1}-a3`,
        time: '03:30 PM',
        title:
          config.direction === 'round-trip'
            ? `Departure to ${fromCity.city}`
            : `Private Transfer & Onward Journey`,
        description: `Comfortable transfer to ${toCity.airportCode} with buffer time for effortless boarding.`,
        locationName: `${toCity.airportCode} Airport`,
        estimatedCostUSD: Math.round(26 * mult),
        category: 'Transit',
        thumbnailUrl: '',
        imageQuery: toCity.heroImageQuery,
        lat: toCity.lat,
        lng: toCity.lng,
      });
    } else {
      const morningTag = selectedActivities[d % selectedActivities.length];
      const afternoonTag = selectedActivities[(d + 1) % selectedActivities.length];
      const mTpl = ACTIVITY_TEMPLATES[morningTag];
      const aTpl = ACTIVITY_TEMPLATES[afternoonTag];
      const highlight = toCity.highlights[d % toCity.highlights.length];

      activities.push({
        id: `d${d + 1}-a1`,
        time: mTpl.time,
        title: d === 1 && highlight ? `${highlight} Experience` : mTpl.title(toCity),
        description: mTpl.desc(toCity),
        locationName: areaName,
        estimatedCostUSD: Math.round(mTpl.cost * mult),
        category: morningTag,
        thumbnailUrl: '',
        imageQuery: galleryQueries[d % galleryQueries.length],
        lat: toCity.lat + oLat,
        lng: toCity.lng + oLng,
      });

      activities.push({
        id: `d${d + 1}-a2`,
        time: '01:00 PM',
        title: `Lunch & Café Break in ${areaName}`,
        description: `Midday pause at a favorite neighborhood bistro chosen for warm atmosphere and local ingredients.`,
        locationName: areaName,
        estimatedCostUSD: Math.round(30 * mult),
        category: 'Food',
        thumbnailUrl: '',
        imageQuery: galleryQueries[(d + 1) % galleryQueries.length],
        lat: toCity.lat + oLat + 0.007,
        lng: toCity.lng + oLng + 0.01,
      });

      activities.push({
        id: `d${d + 1}-a3`,
        time: aTpl.time,
        title: aTpl.title(toCity),
        description: aTpl.desc(toCity),
        locationName: areaName,
        estimatedCostUSD: Math.round(aTpl.cost * mult),
        category: afternoonTag,
        thumbnailUrl: '',
        imageQuery: galleryQueries[(d + 2) % galleryQueries.length],
        lat: toCity.lat + oLat - 0.008,
        lng: toCity.lng + oLng + 0.014,
      });
    }

    // Add primary day pin to map stops
    mapStops.push({
      order: pinCounter++,
      day: d + 1,
      title: `Day ${d + 1}: ${areaName}`,
      subtitle: activities[0].title,
      lat: activities[0].lat,
      lng: activities[0].lng,
    });

    days.push({
      day: d + 1,
      dateLabel: formatDayLabel(dayDate),
      title:
        d === 0
          ? `Arrival & First Impressions of ${toCity.city}`
          : d === config.durationDays - 1
          ? `Slow Morning & Farewell`
          : `Exploring ${areaName}`,
      area: areaName,
      activities,
    });
  }

  // Budget breakdown scaled realistically for total party & days
  const rooms = Math.max(1, Math.ceil(config.travelers / 2));
  const flightPerPerson = estimateFlightUSD(
    fromCity,
    toCity,
    config.direction === 'round-trip'
  );
  const transport = Math.round(
    flightPerPerson * config.travelers * (config.budgetLevel === 'Luxury' ? 1.35 : config.budgetLevel === 'Budget' ? 0.85 : 1) +
      config.durationDays * 18 * config.travelers * 0.5
  );
  const accommodation = Math.round(
    toCity.baseDailyCostUSD * 0.52 * mult * config.durationDays * rooms
  );
  const food = Math.round(
    toCity.baseDailyCostUSD * 0.25 * mult * config.durationDays * config.travelers
  );
  const activitiesTotal = Math.round(
    toCity.baseDailyCostUSD * 0.17 * mult * config.durationDays * config.travelers
  );
  const miscellaneous = Math.round(
    (transport + accommodation + food + activitiesTotal) * 0.07
  );
  const total = transport + accommodation + food + activitiesTotal + miscellaneous;

  const budget: BudgetBreakdown = {
    transport,
    accommodation,
    food,
    activities: activitiesTotal,
    miscellaneous,
    total,
  };

  const baseNight = Math.round(toCity.baseDailyCostUSD * 0.55 * mult);
  const hotels: HotelSuggestion[] = [
    {
      id: `${toCity.id}-hotel-1`,
      name: `Maison ${toCity.city} Courtyard`,
      neighborhood: toCity.nearbyCities[0] || toCity.city,
      tier: 'Boutique',
      rating: 4.9,
      nightlyRateUSD: Math.round(baseNight * 1.08),
      imageUrl: '',
      imageQuery: `${toCity.city} ${HOTEL_IMAGE_QUERIES[0]}`,
      perk: 'Complimentary breakfast & garden terrace',
    },
    {
      id: `${toCity.id}-hotel-2`,
      name: `The ${toCity.nearbyCities[1] || toCity.city} Residence`,
      neighborhood: toCity.nearbyCities[1] || toCity.city,
      tier: 'Comfort',
      rating: 4.7,
      nightlyRateUSD: Math.round(baseNight * 0.88),
      imageUrl: '',
      imageQuery: `${toCity.city} ${HOTEL_IMAGE_QUERIES[1]}`,
      perk: 'Steps from scenic transit & cafés',
    },
    {
      id: `${toCity.id}-hotel-3`,
      name: `Sanctuary Suites ${toCity.city}`,
      neighborhood: toCity.nearbyCities[2] || toCity.city,
      tier: 'Luxury',
      rating: 4.9,
      nightlyRateUSD: Math.round(baseNight * 1.48),
      imageUrl: '',
      imageQuery: `${toCity.city} ${HOTEL_IMAGE_QUERIES[2]}`,
      perk: 'Spa access & late afternoon checkout',
    },
    {
      id: `${toCity.id}-hotel-4`,
      name: `Kinbo Stay ${toCity.city} House`,
      neighborhood: toCity.city,
      tier: 'Value',
      rating: 4.6,
      nightlyRateUSD: Math.round(baseNight * 0.68),
      imageUrl: '',
      imageQuery: toCity.galleryQueries[0] || HOTEL_IMAGE_QUERIES[0],
      perk: 'Minimalist bright rooms & fast Wi-Fi',
    },
  ];

  return {
    id: `trip_${toCity.id}_${Date.now().toString(36)}`,
    title,
    config,
    fromCity,
    toCity,
    rating: toCity.rating,
    heroImage: '',
    heroImageQuery: toCity.heroImageQuery,
    summary: toCity.tagline,
    stopCities: toCity.nearbyCities.slice(0, 3),
    days,
    budget,
    hotels,
    tips: toCity.tips,
    mapStops,
    createdAt: new Date().toISOString(),
  };
}
