export type PhotoOrientation = 'landscape' | 'portrait' | 'squarish';

export interface UnsplashPhotoRecord {
  cacheKey: string;
  imageUrl: string;
  thumbUrl: string;
  altDescription: string;
  photographerName: string;
  photographerUrl: string;
  photoId: string;
  source:
    | 'supabase-cache'
    | 'memory-cache'
    | 'unsplash'
    | 'unsplash-client'
    | 'client-cache'
    | 'verified-fallback';
}

export interface UnsplashFetchResult {
  photo: UnsplashPhotoRecord | null;
  error?: string;
  missingKey?: boolean;
}

interface VerifiedFallbackEntry {
  keywords: string[];
  baseUrl: string;
  altDescription: string;
  photographerName: string;
  photographerUrl: string;
  photoId: string;
}

// Verified live-checked (HTTP 200) real Unsplash photos fetched via the Unsplash API
const VERIFIED_FALLBACKS: VerifiedFallbackEntry[] = [
  {
    keywords: ['neuschwanstein', 'bavaria', 'germany', 'castle', 'alpine castle'],
    baseUrl: 'https://images.unsplash.com/photo-1776015436745-b751f8b8d2d4',
    altDescription: 'Bavarian castle and alpine landscape in Germany',
    photographerName: 'Denisa-Elena Ficau',
    photographerUrl: 'https://unsplash.com/@denisaficau',
    photoId: '__Lug6sC2Gg',
  },
  {
    keywords: ['munich', 'oktoberfest', 'marienplatz', 'deutschland'],
    baseUrl: 'https://images.unsplash.com/photo-1695818317909-7a0f2ebeecd4',
    altDescription: 'Scenic Bavarian view near Munich, Germany',
    photographerName: 'Shutter Speed',
    photographerUrl: 'https://unsplash.com/@shutter_speed_',
    photoId: '6CbBvFMdkJg',
  },
  {
    keywords: ['zermatt', 'matterhorn', 'swiss', 'switzerland', 'alps', 'interlaken', 'lucerne', 'geneva'],
    baseUrl: 'https://images.unsplash.com/photo-1762386084184-022a12e08b37',
    altDescription: 'Scenic Swiss Alps mountains and lake',
    photographerName: 'Thierry Lemaitre',
    photographerUrl: 'https://unsplash.com/@tlemaitre',
    photoId: 'mR0cXPSMMC4',
  },
  {
    keywords: ['zurich'],
    baseUrl: 'https://images.unsplash.com/photo-1780324460833-8c43b33e489c',
    altDescription: 'Lake Zurich and alpine panorama in Switzerland',
    photographerName: 'Daniel R.',
    photographerUrl: 'https://unsplash.com/@misterjackdaniel',
    photoId: 'qxWmJpQzwX4',
  },
  {
    keywords: ['kyoto', 'higashiyama', 'fushimi', 'gion', 'arashiyama', 'osaka', 'nara'],
    baseUrl: 'https://images.unsplash.com/photo-1724690951258-60dd93e115e8',
    altDescription: 'Historic street and temple architecture in Kyoto, Japan',
    photographerName: 'Nguyen Khiem',
    photographerUrl: 'https://unsplash.com/@photosyclist',
    photoId: 'iCTD8IAl39Y',
  },
  {
    keywords: ['bali', 'ubud', 'rice terrace', 'indonesia', 'seminyak', 'canggu', 'lombok', 'tropical'],
    baseUrl: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47',
    altDescription: 'Lush green rice terraces in Ubud, Bali',
    photographerName: 'Niklas Weiss',
    photographerUrl: 'https://unsplash.com/@treesoftheplanet',
    photoId: '-2WlTWZLnRc',
  },
  {
    keywords: ['kolkata', 'victoria memorial', 'howrah', 'calcutta', 'west bengal'],
    baseUrl: 'https://images.unsplash.com/photo-1600080077823-a44592513861',
    altDescription: 'Historic architecture in Kolkata, India',
    photographerName: 'Vishal Rohatgi',
    photographerUrl: 'https://unsplash.com/@vishalrohatgi',
    photoId: 'yYvi5cMpBA0',
  },
  {
    keywords: ['dhaka', 'ahsan manzil', 'bangladesh'],
    baseUrl: 'https://images.unsplash.com/photo-1589023025635-addd8d0392f8',
    altDescription: 'Landmark architecture in Dhaka, Bangladesh',
    photographerName: 'Moinul Mithu',
    photographerUrl: 'https://unsplash.com/@moinulmithu',
    photoId: 'O6vpErRL75g',
  },
  {
    keywords: ['sylhet', 'tea garden', 'sreemangal', 'chittagong', 'chattogram', 'bandarban', 'rangamati', 'sajek', 'mist', 'hills', 'valley', 'forest', 'nature'],
    baseUrl: 'https://images.unsplash.com/photo-1455157823797-3019317cbcf0',
    altDescription: 'Rolling emerald tea plantations and misty hills',
    photographerName: 'Ravi Pinisetti',
    photographerUrl: 'https://unsplash.com/@ravipinisetti',
    photoId: 'ySQXoZLAsmc',
  },
  {
    keywords: ['delhi', 'humayun', 'jaipur', 'agra', 'taj mahal', 'rajasthan', 'india', 'temple', 'sandstone'],
    baseUrl: 'https://images.unsplash.com/photo-1597040663342-45b6af3d91a5',
    altDescription: 'Sandstone heritage dome and gardens in India',
    photographerName: 'Junaid Ahmad Ansari',
    photographerUrl: 'https://unsplash.com/@junaidahmadansari',
    photoId: '9WP-NVh2d6U',
  },
  {
    keywords: ['mumbai', 'marine drive', 'bandra', 'bridge', 'harbor', 'harbour', 'sunset'],
    baseUrl: 'https://images.unsplash.com/photo-1776964176666-b44e86f5f45c',
    altDescription: 'Coastal suspension bridge over the ocean at sunset',
    photographerName: 'Ishaan Sen',
    photographerUrl: 'https://unsplash.com/@ishaanthephotoman',
    photoId: 'PkWaGNTWbcE',
  },
  {
    keywords: ['goa', 'coxs bazar', 'cox', 'bazar', 'beach', 'coast', 'ocean', 'island', 'maldives', 'phuket', 'sea', 'shore'],
    baseUrl: 'https://images.unsplash.com/photo-1713777072955-f9e9d0657df4',
    altDescription: 'Sunlit ocean coastline and tropical vista',
    photographerName: 'Rohit Sardar',
    photographerUrl: 'https://unsplash.com/@spectre333',
    photoId: 'KBLmUT-2WJo',
  },
  {
    keywords: ['paris', 'eiffel', 'seine', 'louvre', 'france', 'montmartre', 'europe', 'cafe', 'café', 'boutique', 'hotel', 'courtyard', 'suite'],
    baseUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34',
    altDescription: 'Paris cityscape and the Eiffel Tower in morning light',
    photographerName: 'Chris Karidis',
    photographerUrl: 'https://unsplash.com/@chriskaridis',
    photoId: 'nnzkZNYWHaU',
  },
  {
    keywords: ['london', 'thames', 'tower bridge', 'big ben', 'uk', 'england', 'britain'],
    baseUrl: 'https://images.unsplash.com/photo-1543832923-44667a44c804',
    altDescription: 'Tower Bridge along the River Thames in London',
    photographerName: 'David Monaghan',
    photographerUrl: 'https://unsplash.com/@rubicon99',
    photoId: 'J-wEJwSiAbQ',
  },
  {
    keywords: ['tokyo', 'fuji', 'shibuya', 'shinjuku', 'japan'],
    baseUrl: 'https://images.unsplash.com/photo-1593839154339-377e24b3ba32',
    altDescription: 'Tokyo skyline landmark in Japan',
    photographerName: 'Clement Souchet',
    photographerUrl: 'https://unsplash.com/@windclems',
    photoId: 'FVK-lpEc-Bc',
  },
  {
    keywords: ['dubai', 'burj', 'uae', 'abu dhabi', 'desert', 'doha', 'skyline'],
    baseUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c',
    altDescription: 'Dubai skyline and Burj Khalifa at golden hour',
    photographerName: 'David Rodrigo',
    photographerUrl: 'https://unsplash.com/@david__r',
    photoId: 'Fr6zexbmjmc',
  },
  {
    keywords: ['bangkok', 'wat arun', 'thailand', 'chiang mai', 'singapore', 'kuala lumpur', 'river', 'city'],
    baseUrl: 'https://images.unsplash.com/photo-1601224335112-b74158e231ec',
    altDescription: 'Golden river skyline view in Bangkok, Thailand',
    photographerName: 'Bradley Prentice',
    photographerUrl: 'https://unsplash.com/@bradley_prentice',
    photoId: 'dYER_zrGCmI',
  },
];

const DEFAULT_FALLBACK = VERIFIED_FALLBACKS[2]; // Scenic Swiss Alps lake

function buildSizedUrl(baseUrl: string, width: number): string {
  return `${baseUrl}?auto=format&fit=crop&w=${width}&q=80`;
}

export function getFallbackUnsplashPhoto(
  query: string,
  orientation: PhotoOrientation = 'landscape'
): UnsplashPhotoRecord {
  const cleanQuery = query.replace(/\s+/g, ' ').trim().toLowerCase();
  const matched =
    VERIFIED_FALLBACKS.find((entry) =>
      entry.keywords.some((kw) => cleanQuery.includes(kw))
    ) ?? DEFAULT_FALLBACK;

  const mainWidth = orientation === 'portrait' ? 900 : 1080;

  return {
    cacheKey: normalizePhotoKey(query, orientation),
    imageUrl: buildSizedUrl(matched.baseUrl, mainWidth),
    thumbUrl: buildSizedUrl(matched.baseUrl, 400),
    altDescription: matched.altDescription,
    photographerName: matched.photographerName,
    photographerUrl: matched.photographerUrl,
    photoId: matched.photoId,
    source: 'verified-fallback',
  };
}

const CLIENT_CACHE_KEY = 'kinbo_unsplash_photo_cache_v1';
const memoryCache = new Map<string, UnsplashPhotoRecord>();
const inFlight = new Map<string, Promise<UnsplashFetchResult>>();
let storageHydrated = false;
let lastRateLimitToastAt = 0;

function emitRateLimitToast(message: string) {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastRateLimitToastAt < 4500) return;
  lastRateLimitToastAt = now;
  window.dispatchEvent(new CustomEvent('kinbo:toast', { detail: message }));
}

function isSafeImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'images.unsplash.com';
  } catch {
    return false;
  }
}

function isSafeProfileUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'unsplash.com' || parsed.hostname === 'www.unsplash.com')
    ) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function hydrateStorageOnce() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, UnsplashPhotoRecord>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && isSafeImageUrl(v.imageUrl) && v.source !== 'verified-fallback') {
        memoryCache.set(k, { ...v, source: 'client-cache' });
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function persistCache() {
  if (typeof window === 'undefined') return;
  try {
    const snapshot: Record<string, UnsplashPhotoRecord> = {};
    // Keep up to 150 live-fetched cached entries client-side
    const entries = Array.from(memoryCache.entries())
      .filter(([, v]) => v.source !== 'verified-fallback')
      .slice(-150);
    for (const [k, v] of entries) {
      snapshot[k] = v;
    }
    window.localStorage.setItem(CLIENT_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

export function normalizePhotoKey(
  query: string,
  orientation: PhotoOrientation = 'landscape'
): string {
  const clean = query.replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);
  return `${clean}|${orientation}`;
}

export function getCachedUnsplashPhoto(
  query: string,
  orientation: PhotoOrientation = 'landscape'
): UnsplashPhotoRecord | null {
  hydrateStorageOnce();
  const key = normalizePhotoKey(query, orientation);
  return memoryCache.get(key) ?? null;
}

interface DirectUnsplashResult {
  id?: string;
  alt_description?: string | null;
  description?: string | null;
  urls?: {
    regular?: string;
    small?: string;
    thumb?: string;
  };
  user?: {
    name?: string;
    links?: {
      html?: string;
    };
  };
}

async function fetchDirectFromUnsplash(
  query: string,
  orientation: PhotoOrientation,
  key: string
): Promise<UnsplashPhotoRecord | null> {
  const clientAccessKey = (
    import.meta.env.VITE_UNSPLASH_ACCESS_KEY as string | undefined
  )?.trim();
  if (!clientAccessKey) return null;

  try {
    const endpoint = new URL('https://api.unsplash.com/search/photos');
    endpoint.searchParams.set('query', query);
    endpoint.searchParams.set('per_page', '5');
    endpoint.searchParams.set('orientation', orientation);
    endpoint.searchParams.set('content_filter', 'high');

    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Client-ID ${clientAccessKey}`,
        'Accept-Version': 'v1',
      },
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as { results?: DirectUnsplashResult[] };
    const candidate = (payload.results || []).find((item) =>
      isSafeImageUrl(item.urls?.regular)
    );
    if (!candidate || !candidate.urls?.regular) return null;

    const thumbUrl = isSafeImageUrl(candidate.urls.small)
      ? candidate.urls.small
      : isSafeImageUrl(candidate.urls.thumb)
      ? candidate.urls.thumb
      : candidate.urls.regular;

    return {
      cacheKey: key,
      imageUrl: candidate.urls.regular,
      thumbUrl,
      altDescription: (
        candidate.alt_description ||
        candidate.description ||
        query
      ).slice(0, 200),
      photographerName: (candidate.user?.name || 'Unsplash').slice(0, 120),
      photographerUrl: isSafeProfileUrl(candidate.user?.links?.html),
      photoId: String(candidate.id || '').slice(0, 64),
      source: 'unsplash-client',
    };
  } catch {
    return null;
  }
}

export async function fetchUnsplashPhoto(
  query: string,
  orientation: PhotoOrientation = 'landscape'
): Promise<UnsplashFetchResult> {
  hydrateStorageOnce();
  const cleanQuery = query.replace(/\s+/g, ' ').trim().slice(0, 120);
  if (cleanQuery.length < 2) {
    return { photo: getFallbackUnsplashPhoto(query || 'travel', orientation) };
  }

  const key = normalizePhotoKey(cleanQuery, orientation);
  const cached = memoryCache.get(key);
  if (cached) {
    return { photo: cached };
  }

  const existing = inFlight.get(key);
  if (existing) {
    return existing;
  }

  const request = (async (): Promise<UnsplashFetchResult> => {
    try {
      // 1. Try server-side proxy (/api/unsplash-photo) first when server.ts is running
      try {
        const params = new URLSearchParams({
          query: cleanQuery,
          orientation,
        });
        const response = await fetch(`/api/unsplash-photo?${params.toString()}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });

        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        const isJsonResponse = contentType.includes('application/json');

        if (response.status === 429 && isJsonResponse) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string };
          emitRateLimitToast(
            payload.error || 'Too many requests. Please wait a minute and try again.'
          );
        } else if (response.ok && isJsonResponse) {
          const payload = (await response.json().catch(() => ({}))) as Partial<
            UnsplashPhotoRecord
          >;

          if (isSafeImageUrl(payload.imageUrl)) {
            const record: UnsplashPhotoRecord = {
              cacheKey: payload.cacheKey || key,
              imageUrl: payload.imageUrl,
              thumbUrl: isSafeImageUrl(payload.thumbUrl)
                ? payload.thumbUrl
                : payload.imageUrl,
              altDescription: payload.altDescription || cleanQuery,
              photographerName: payload.photographerName || 'Unsplash',
              photographerUrl: isSafeProfileUrl(payload.photographerUrl),
              photoId: payload.photoId || '',
              source: payload.source || 'unsplash',
            };

            memoryCache.set(key, record);
            persistCache();
            return { photo: record };
          }
        }
      } catch {
        // Static deployment or offline proxy — proceed to client-side fallback
      }

      // 2. Fallback for static deployments (e.g. Vercel without server.ts):
      //    query Unsplash directly using VITE_UNSPLASH_ACCESS_KEY if configured
      const directPhoto = await fetchDirectFromUnsplash(cleanQuery, orientation, key);
      if (directPhoto) {
        memoryCache.set(key, directPhoto);
        persistCache();
        return { photo: directPhoto };
      }

      // 3. Final safety net: verified real Unsplash photo URLs (never show unavailable state)
      return { photo: getFallbackUnsplashPhoto(cleanQuery, orientation) };
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, request);
  return request;
}
