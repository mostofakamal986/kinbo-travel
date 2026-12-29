export type PhotoOrientation = 'landscape' | 'portrait' | 'squarish';

export interface UnsplashPhotoRecord {
  cacheKey: string;
  imageUrl: string;
  thumbUrl: string;
  altDescription: string;
  photographerName: string;
  photographerUrl: string;
  photoId: string;
  source: 'supabase-cache' | 'memory-cache' | 'unsplash' | 'client-cache';
}

export interface UnsplashFetchResult {
  photo: UnsplashPhotoRecord | null;
  error?: string;
  missingKey?: boolean;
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

function hydrateStorageOnce() {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(CLIENT_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, UnsplashPhotoRecord>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [k, v] of Object.entries(parsed)) {
      if (v && isSafeImageUrl(v.imageUrl)) {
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
    // Keep up to 150 cached destination/activity entries client-side
    const entries = Array.from(memoryCache.entries()).slice(-150);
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

export async function fetchUnsplashPhoto(
  query: string,
  orientation: PhotoOrientation = 'landscape'
): Promise<UnsplashFetchResult> {
  hydrateStorageOnce();
  const cleanQuery = query.replace(/\s+/g, ' ').trim().slice(0, 120);
  if (cleanQuery.length < 2) {
    return { photo: null, error: 'Missing image query.' };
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
      const params = new URLSearchParams({
        query: cleanQuery,
        orientation,
      });
      const response = await fetch(`/api/unsplash-photo?${params.toString()}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      const payload = (await response.json().catch(() => ({}))) as Partial<
        UnsplashPhotoRecord & { error: string; missingKey: boolean }
      >;

      if (!response.ok) {
        const message = payload.error || 'Unable to load destination photo.';
        if (response.status === 429) {
          emitRateLimitToast(
            payload.error || 'Too many requests. Please wait a minute and try again.'
          );
        }
        return {
          photo: null,
          error: message,
          missingKey: Boolean(payload.missingKey),
        };
      }

      if (!isSafeImageUrl(payload.imageUrl)) {
        return { photo: null, error: 'Received invalid image URL.' };
      }

      const record: UnsplashPhotoRecord = {
        cacheKey: payload.cacheKey || key,
        imageUrl: payload.imageUrl,
        thumbUrl: isSafeImageUrl(payload.thumbUrl)
          ? payload.thumbUrl
          : payload.imageUrl,
        altDescription: payload.altDescription || cleanQuery,
        photographerName: payload.photographerName || 'Unsplash',
        photographerUrl: payload.photographerUrl || '',
        photoId: payload.photoId || '',
        source: payload.source || 'unsplash',
      };

      memoryCache.set(key, record);
      persistCache();
      return { photo: record };
    } catch {
      return { photo: null, error: 'Network error loading photo.' };
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, request);
  return request;
}
