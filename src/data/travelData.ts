import { WORLD_CURRENCIES } from './currencies';
import { formatMoneyWithRates } from '../lib/currencyRates';
import {
  CoinPricingTier,
  CurrencyCode,
  CurrencyOption,
  DestinationCategory,
  DestinationEscape,
  HowItWorksStep,
} from '../types/travel';

export const CURRENCIES: CurrencyOption[] = WORLD_CURRENCIES;

export function formatCurrency(
  amountUSD: number,
  currencyCode: CurrencyCode,
  options?: { roundWhole?: boolean }
): string {
  return formatMoneyWithRates(amountUSD, currencyCode, undefined, options);
}

export const CATEGORIES: DestinationCategory[] = [
  'All',
  'Nature',
  'Culture',
  'Alps',
  'Beaches',
];

export const DESTINATION_ESCAPES: DestinationEscape[] = [
  {
    id: 'germany-escape',
    title: 'Germany Escape',
    country: 'Germany',
    regionLabel: 'Bavaria & Munich',
    categories: ['Culture', 'Nature', 'Alps'],
    durationDays: 7,
    estimatedCostUSD: 1850,
    bestSeason: 'May – Oct',
    imageQuery: 'Neuschwanstein castle Bavaria Germany alpine landscape',
    fallbackGradient: 'from-[#6f8f7b] via-[#97b39e] to-[#dfecdf]',
    shortDescription:
      'Fairytale Bavarian castles, lakeside beer gardens, and scenic alpine rails balanced with unhurried city mornings.',
    routeOrigin: 'India (DEL)',
    flightEstimate: '8h 40m direct',
    sampleDays: [
      {
        day: 1,
        title: 'Arrival in Munich & Old Town Stroll',
        highlights: [
          'Check into a quiet courtyard hotel near Marienplatz',
          'Afternoon walk through the English Garden and Eisbach wave',
          'Candlelit seasonal dinner in a historic Viktualienmarkt cellar',
        ],
        stayArea: 'Altstadt-Lehel, Munich',
      },
      {
        day: 2,
        title: 'Neuschwanstein Castle & Alpsee',
        highlights: [
          'Early regional train south toward Füssen alpine foothills',
          'Guided morning visit to Neuschwanstein before peak crowds',
          'Lakeside loop walk around emerald Alpsee waters',
        ],
        stayArea: 'Schwangau Village',
      },
      {
        day: 3,
        title: 'Lake Eibsee & Zugspitze Ridge',
        highlights: [
          'Cogwheel ascent to Germany’s highest panoramic terrace',
          'Slow lunch overlooking sunlit glacial peaks',
          'Evening return to Munich with café stop in Schwabing',
        ],
        stayArea: 'Garmisch-Partenkirchen',
      },
    ],
  },
  {
    id: 'swiss-alps',
    title: 'Swiss Alps',
    country: 'Switzerland',
    regionLabel: 'Zermatt & Engadin',
    categories: ['Alps', 'Nature'],
    durationDays: 6,
    estimatedCostUSD: 2490,
    bestSeason: 'Jun – Sep / Dec – Mar',
    imageQuery: 'Zermatt Matterhorn Swiss Alps lake scenic',
    fallbackGradient: 'from-[#5a7582] via-[#93adb5] to-[#dfecdf]',
    shortDescription:
      'Car-free alpine villages, panoramic glacier trains, and quiet timber chalets framed by the Matterhorn.',
    routeOrigin: 'London (LHR)',
    flightEstimate: '1h 45m + rail',
    sampleDays: [
      {
        day: 1,
        title: 'Zurich to Zermatt Scenic Rail',
        highlights: [
          'Panoramic train journey past Lake Thun and Rhone valleys',
          'Arrive in car-free Zermatt village by mountain railway',
          'Golden hour terrace aperitivo facing the Matterhorn',
        ],
        stayArea: 'Zermatt Village',
      },
      {
        day: 2,
        title: 'Gornergrat Sunrise & Five Lakes',
        highlights: [
          'Dawn cogwheel train to the Gornergrat ridge observatory',
          'Gentle downhill hike across mirror-clear alpine tarns',
          'Fireside alpine fondue at a mountain timber inn',
        ],
        stayArea: 'Zermatt Village',
      },
      {
        day: 3,
        title: 'Glacier Paradise & Thermal Spa',
        highlights: [
          'Cableway crossing over glacial valleys into pure high air',
          'Afternoon recovery in warm outdoor cedar thermal pools',
          'Quiet bakery crawl along Bahnhofstrasse',
        ],
        stayArea: 'St. Moritz',
      },
    ],
  },
  {
    id: 'kyoto-culture',
    title: 'Kyoto Culture',
    country: 'Japan',
    regionLabel: 'Higashiyama & Arashiyama',
    categories: ['Culture', 'Nature'],
    durationDays: 8,
    estimatedCostUSD: 2140,
    bestSeason: 'Mar – May / Oct – Nov',
    imageQuery: 'Kyoto Higashiyama temple street Japan lantern',
    fallbackGradient: 'from-[#7d8d78] via-[#b4beaa] to-[#dfecdf]',
    shortDescription:
      'Mossy temple gardens, lantern-lit wooden lanes, private tea rituals, and seasonal kaiseki dining.',
    routeOrigin: 'Singapore (SIN)',
    flightEstimate: '6h 35m direct',
    sampleDays: [
      {
        day: 1,
        title: 'Higashiyama Lanterns & Ryokan Check-In',
        highlights: [
          'Evening check-in to a tatami ryokan with cedar soaking tub',
          'Twilight stroll along stone-paved Ninenzaka alleys',
          'Seasonal multi-course kaiseki dinner by the garden',
        ],
        stayArea: 'Higashiyama Ward',
      },
      {
        day: 2,
        title: 'Kiyomizu-dera Dawn & Tea Ceremony',
        highlights: [
          'Sunrise visit to Kiyomizu-dera wooden stage before tour buses',
          'Matcha ceremony inside a quiet family-run teahouse',
          'Ceramic gallery browsing near Philosopher’s Path',
        ],
        stayArea: 'Gion & Higashiyama',
      },
      {
        day: 3,
        title: 'Arashiyama Bamboo & River Boat',
        highlights: [
          'Early walk through Arashiyama bamboo grove and Tenryu-ji',
          'Traditional wooden boat drift down Hozu River gorge',
          'Handmade soba lunch overlooking maple hills',
        ],
        stayArea: 'Arashiyama',
      },
    ],
  },
  {
    id: 'bali-retreat',
    title: 'Bali Retreat',
    country: 'Indonesia',
    regionLabel: 'Ubud & Uluwatu',
    categories: ['Beaches', 'Nature', 'Culture'],
    durationDays: 7,
    estimatedCostUSD: 1420,
    bestSeason: 'Apr – Oct',
    imageQuery: 'Ubud Bali rice terraces tropical morning',
    fallbackGradient: 'from-[#4f7c6f] via-[#8eb3a2] to-[#dfecdf]',
    shortDescription:
      'Misty emerald rice terraces, clifftop ocean coves, restorative wellness villas, and warm island hospitality.',
    routeOrigin: 'Sydney (SYD)',
    flightEstimate: '6h 15m direct',
    sampleDays: [
      {
        day: 1,
        title: 'Ubud Jungle Villa & Sunset Walk',
        highlights: [
          'Check into an open-air bamboo villa above the valley',
          'Easy golden-hour stroll along Campuhan Ridge trail',
          'Botanical farm-to-table tasting menu under soft lanterns',
        ],
        stayArea: 'Sayan Ridge, Ubud',
      },
      {
        day: 2,
        title: 'Tegallalang Terraces & Water Temple',
        highlights: [
          'Misty morning walk across quiet tiered rice paddies',
          'Traditional purification visit at Tirta Empul spring temple',
          'Afternoon Balinese herbal spa ritual and pool rest',
        ],
        stayArea: 'Ubud Highlands',
      },
      {
        day: 3,
        title: 'Uluwatu Cliffs & Hidden Coves',
        highlights: [
          'Coastal transfer south to white-limestone sea cliffs',
          'Calm afternoon swim at Thomas Beach hidden cove',
          'Acoustic sunset overlooking Indian Ocean swells',
        ],
        stayArea: 'Uluwatu Coast',
      },
    ],
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: '1',
    title: 'Choose Route & Budget',
    description:
      'Pick your origin, dream destination, travel dates, pace, and comfortable spending range in seconds.',
    detail: 'Supports 190+ destinations & multi-currency budgets',
    icon: 'compass',
  },
  {
    stepNumber: '2',
    title: 'AI Builds Your Plan',
    description:
      'Receive a calm, day-by-day itinerary weaving boutique stays, local eateries, scenic transit, and realistic timing.',
    detail: 'Tailored to weather, season, and travel rhythm',
    icon: 'sparkles',
  },
  {
    stepNumber: '3',
    title: 'Save & Travel',
    description:
      'Refine any stop effortlessly, keep your polished itinerary in one place, and travel with total clarity.',
    detail: 'Shareable route summaries & offline-friendly layout',
    icon: 'bookmark',
  },
];

export const COIN_PRICING_TIERS: CoinPricingTier[] = [
  {
    id: 'free-starter',
    name: 'Free Starter',
    coins: 150,
    priceUSD: 0,
    isFree: true,
    badge: 'Welcome Gift',
    badgeVariant: 'butter',
    perks: [
      '150 Free Coins on signup',
      'Generate up to 3 complete trips',
      'Explore all curated escapes',
    ],
    ctaLabel: 'Claim 150 Free Coins',
  },
  {
    id: 'starter',
    name: 'Starter',
    coins: 50,
    priceUSD: 1.0,
    perks: [
      '50 Coins top-up anytime',
      'Instant AI itinerary refresh',
      'Coins never expire',
    ],
    ctaLabel: 'Choose Starter',
  },
  {
    id: 'explorer',
    name: 'Explorer',
    coins: 500,
    priceUSD: 8.0,
    highlighted: true,
    badge: '★ Most Popular',
    badgeVariant: 'dark',
    discountLabel: '20% Off',
    perks: [
      '500 Coins for frequent trips',
      'Plan ~10 multi-city routes',
      'Save & compare custom variations',
    ],
    ctaLabel: 'Choose Explorer',
  },
  {
    id: 'voyager',
    name: 'Voyager',
    coins: 2000,
    priceUSD: 26.0,
    badge: 'Best Value',
    badgeVariant: 'butter',
    discountLabel: '35% Off',
    perks: [
      '2,000 Coins for year-round travel',
      'Plan ~40 bespoke itineraries',
      'Ideal for families & group planners',
    ],
    ctaLabel: 'Choose Voyager',
  },
];
