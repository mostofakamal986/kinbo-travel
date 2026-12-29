import 'dotenv/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const RATE_LIMIT_MESSAGE =
  'Too many requests. Please wait a minute and try again.';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_LIMIT_BUCKETS = 10_000;

function createRateLimiter(options: {
  name: string;
  windowMs: number;
  max: number;
  keyExtractor: (req: Request) => string[];
}) {
  const buckets = new Map<string, RateLimitBucket>();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, options.windowMs);
  cleanup.unref();

  return (req: Request, res: Response, next: () => void) => {
    const now = Date.now();
    const keys = options
      .keyExtractor(req)
      .filter((k) => k.length > 0)
      .map((k) => `${options.name}:${k}`);

    let worstRemaining = options.max;
    let worstResetAt = now + options.windowMs;
    let blocked = false;

    for (const key of keys) {
      // Bound map growth under distributed spray
      if (!buckets.has(key) && buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
        const firstKey = buckets.keys().next().value;
        if (firstKey) buckets.delete(firstKey);
      }

      let bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        bucket = { count: 0, resetAt: now + options.windowMs };
        buckets.set(key, bucket);
      }

      if (bucket.count >= options.max) {
        blocked = true;
        worstRemaining = 0;
        worstResetAt = Math.max(worstResetAt, bucket.resetAt);
      }
    }

    if (blocked) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((worstResetAt - now) / 1000)
      );
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.setHeader('X-RateLimit-Limit', String(options.max));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader(
        'X-RateLimit-Reset',
        String(Math.ceil(worstResetAt / 1000))
      );
      res.status(429).json({
        error: RATE_LIMIT_MESSAGE,
        retryAfterSeconds,
      });
      return;
    }

    for (const key of keys) {
      const bucket = buckets.get(key);
      if (!bucket) continue;
      bucket.count += 1;
      worstRemaining = Math.min(worstRemaining, options.max - bucket.count);
      worstResetAt = Math.min(worstResetAt, bucket.resetAt);
    }

    res.setHeader('X-RateLimit-Limit', String(options.max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, worstRemaining)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(worstResetAt / 1000)));
    next();
  };
}

function getClientIp(req: Request): string {
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
}

function getSanitizedUserId(req: Request): string {
  const rawHeader = req.headers['x-user-id'];
  if (typeof rawHeader !== 'string') return '';
  const clean = rawHeader.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return clean;
}

const tripGenerateRateLimiter = createRateLimiter({
  name: 'trip-generate',
  windowMs: 60_000,
  max: 5,
  keyExtractor: (req) => {
    const ip = getClientIp(req);
    const userId = getSanitizedUserId(req);
    return userId ? [`ip:${ip}`, `user:${userId}`] : [`ip:${ip}`];
  },
});

const unsplashPhotoRateLimiter = createRateLimiter({
  name: 'unsplash-photo',
  windowMs: 60_000,
  max: 30,
  keyExtractor: (req) => [`ip:${getClientIp(req)}`],
});

type PhotoOrientation = 'landscape' | 'portrait' | 'squarish';

interface CachedPhotoResponse {
  cacheKey: string;
  imageUrl: string;
  thumbUrl: string;
  altDescription: string;
  photographerName: string;
  photographerUrl: string;
  photoId: string;
  source: 'supabase-cache' | 'memory-cache' | 'unsplash';
}

interface UnsplashSearchPhoto {
  id: string;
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

interface UnsplashSearchPayload {
  results?: UnsplashSearchPhoto[];
}

const VALID_ORIENTATIONS = new Set<PhotoOrientation>([
  'landscape',
  'portrait',
  'squarish',
]);

// Server-side Supabase client (uses service role key when set so caching works with RLS)
const supabaseServerUrl = (
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ''
).trim();
const supabaseServerKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
).trim();
const supabaseReadFallbackKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

const supabaseReader: SupabaseClient | null =
  supabaseServerUrl && supabaseReadFallbackKey
    ? createClient(supabaseServerUrl, supabaseReadFallbackKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const supabaseWriter: SupabaseClient | null =
  supabaseServerUrl && supabaseServerKey
    ? createClient(supabaseServerUrl, supabaseServerKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

// Fast process-level cache + in-flight deduplication to avoid duplicate Unsplash API calls
const memoryCache = new Map<string, CachedPhotoResponse>();
const inFlightRequests = new Map<string, Promise<CachedPhotoResponse | null>>();

function normalizeQuery(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function normalizeOrientation(raw: unknown): PhotoOrientation {
  if (typeof raw === 'string' && VALID_ORIENTATIONS.has(raw as PhotoOrientation)) {
    return raw as PhotoOrientation;
  }
  return 'landscape';
}

function isSafeUnsplashImageUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'images.unsplash.com'
    );
  } catch {
    return false;
  }
}

function isSafeUnsplashProfileUrl(url: string | undefined): string {
  if (!url) return '';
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

function buildCacheKey(query: string, orientation: PhotoOrientation): string {
  return `${query.toLowerCase()}|${orientation}`;
}

async function lookupSupabaseCache(
  cacheKey: string
): Promise<CachedPhotoResponse | null> {
  if (!supabaseReader) return null;
  try {
    const { data, error } = await supabaseReader
      .from('destination_images')
      .select(
        'cache_key, image_url, thumb_url, alt_description, photographer_name, photographer_url, unsplash_photo_id'
      )
      .eq('cache_key', cacheKey)
      .maybeSingle();

    if (error || !data) return null;
    if (!isSafeUnsplashImageUrl(data.image_url)) return null;

    return {
      cacheKey: data.cache_key,
      imageUrl: data.image_url,
      thumbUrl: isSafeUnsplashImageUrl(data.thumb_url)
        ? data.thumb_url
        : data.image_url,
      altDescription: data.alt_description || '',
      photographerName: data.photographer_name || '',
      photographerUrl: isSafeUnsplashProfileUrl(data.photographer_url),
      photoId: data.unsplash_photo_id || '',
      source: 'supabase-cache',
    };
  } catch {
    return null;
  }
}

async function saveToSupabaseCache(
  query: string,
  orientation: PhotoOrientation,
  photo: CachedPhotoResponse
): Promise<void> {
  if (!supabaseWriter) return;
  try {
    await supabaseWriter.from('destination_images').upsert(
      {
        cache_key: photo.cacheKey,
        query,
        orientation,
        image_url: photo.imageUrl,
        thumb_url: photo.thumbUrl,
        alt_description: photo.altDescription,
        photographer_name: photo.photographerName,
        photographer_url: photo.photographerUrl,
        unsplash_photo_id: photo.photoId,
      },
      { onConflict: 'cache_key' }
    );
  } catch {
    // Cache persistence failures must not break image delivery
  }
}

async function fetchFromUnsplashApi(
  query: string,
  orientation: PhotoOrientation,
  cacheKey: string
): Promise<CachedPhotoResponse | null> {
  const accessKey = (process.env.UNSPLASH_ACCESS_KEY || '').trim();
  if (!accessKey) {
    throw Object.assign(new Error('UNSPLASH_KEY_MISSING'), { statusCode: 503 });
  }

  const endpoint = new URL('https://api.unsplash.com/search/photos');
  endpoint.searchParams.set('query', query);
  endpoint.searchParams.set('per_page', '5');
  endpoint.searchParams.set('orientation', orientation);
  endpoint.searchParams.set('content_filter', 'high');

  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      Authorization: `Client-ID ${accessKey}`,
      'Accept-Version': 'v1',
    },
    signal: AbortSignal.timeout(8000),
  });

  if (response.status === 401 || response.status === 403) {
    throw Object.assign(new Error('UNSPLASH_AUTH_FAILED'), {
      statusCode: response.status === 403 ? 429 : 502,
    });
  }
  if (!response.ok) {
    throw Object.assign(new Error('UNSPLASH_UPSTREAM_ERROR'), {
      statusCode: 502,
    });
  }

  const payload = (await response.json()) as UnsplashSearchPayload;
  const candidate = (payload.results || []).find((item) =>
    isSafeUnsplashImageUrl(item.urls?.regular)
  );
  if (!candidate || !candidate.urls?.regular) {
    return null;
  }

  const thumbUrl = isSafeUnsplashImageUrl(candidate.urls.small)
    ? candidate.urls.small
    : isSafeUnsplashImageUrl(candidate.urls.thumb)
    ? candidate.urls.thumb
    : candidate.urls.regular;

  const photo: CachedPhotoResponse = {
    cacheKey,
    imageUrl: candidate.urls.regular,
    thumbUrl,
    altDescription: (
      candidate.alt_description ||
      candidate.description ||
      query
    ).slice(0, 200),
    photographerName: (candidate.user?.name || 'Unsplash').slice(0, 120),
    photographerUrl: isSafeUnsplashProfileUrl(candidate.user?.links?.html),
    photoId: String(candidate.id || '').slice(0, 64),
    source: 'unsplash',
  };

  memoryCache.set(cacheKey, photo);
  await saveToSupabaseCache(query, orientation, photo);
  return photo;
}

async function resolvePhoto(
  query: string,
  orientation: PhotoOrientation
): Promise<CachedPhotoResponse | null> {
  const cacheKey = buildCacheKey(query, orientation);

  // 1. Fast server memory cache
  const inMemory = memoryCache.get(cacheKey);
  if (inMemory) {
    return { ...inMemory, source: 'memory-cache' };
  }

  // 2. Deduplicate concurrent calls for the same destination query
  const pending = inFlightRequests.get(cacheKey);
  if (pending) {
    return pending;
  }

  const work = (async (): Promise<CachedPhotoResponse | null> => {
    // 3. Persistent Supabase cache check so each place is fetched only once
    const fromSupabase = await lookupSupabaseCache(cacheKey);
    if (fromSupabase) {
      memoryCache.set(cacheKey, fromSupabase);
      return fromSupabase;
    }

    // 4. Live Unsplash API lookup using server-only UNSPLASH_ACCESS_KEY
    return fetchFromUnsplashApi(query, orientation, cacheKey);
  })();

  inFlightRequests.set(cacheKey, work);
  try {
    return await work;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Public non-secret config status endpoint
  app.get('/api/config-status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      unsplashConfigured: Boolean((process.env.UNSPLASH_ACCESS_KEY || '').trim()),
      supabaseCacheReadConfigured: Boolean(supabaseReader),
      supabaseCacheWriteConfigured: Boolean(supabaseWriter),
      geminiConfigured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    });
  });

  // Rate-limited trip generation endpoint (max 5 requests / minute / IP & user)
  app.post(
    '/api/trip/generate',
    tripGenerateRateLimiter,
    (req: Request, res: Response) => {
      const body = (req.body || {}) as Record<string, unknown>;
      const fromCityId =
        typeof body.fromCityId === 'string'
          ? body.fromCityId.trim().slice(0, 64)
          : '';
      const toCityId =
        typeof body.toCityId === 'string'
          ? body.toCityId.trim().slice(0, 64)
          : '';
      const durationDays = Number(body.durationDays);
      const travelers = Number(body.travelers);

      if (
        !fromCityId ||
        !toCityId ||
        !Number.isFinite(durationDays) ||
        durationDays < 1 ||
        durationDays > 30 ||
        !Number.isFinite(travelers) ||
        travelers < 1 ||
        travelers > 12
      ) {
        res.status(400).json({
          error: 'Invalid trip parameters. Please review your route and dates.',
        });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        requestId: `gen_${Date.now().toString(36)}`,
        generatedAt: new Date().toISOString(),
      });
    }
  );

  // Server-side Unsplash Search proxy with rate limiting (max 30 / minute / IP)
  // and persistent Supabase caching
  app.get(
    '/api/unsplash-photo',
    unsplashPhotoRateLimiter,
    async (req: Request, res: Response) => {
    const query = normalizeQuery(req.query.query);
    const orientation = normalizeOrientation(req.query.orientation);

    if (query.length < 2) {
      res.status(400).json({ error: 'Please provide a valid image search query.' });
      return;
    }

    try {
      const photo = await resolvePhoto(query, orientation);
      if (!photo) {
        res.status(404).json({ error: 'No matching Unsplash photo found.' });
        return;
      }

      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      res.json(photo);
    } catch (err) {
      const statusCode =
        typeof (err as { statusCode?: unknown })?.statusCode === 'number'
          ? ((err as { statusCode: number }).statusCode)
          : 500;
      const code = err instanceof Error ? err.message : 'UNKNOWN';

      if (code === 'UNSPLASH_KEY_MISSING') {
        res.status(503).json({
          error: 'Add UNSPLASH_ACCESS_KEY to your server environment to load destination photos.',
          missingKey: true,
        });
        return;
      }
      if (code === 'UNSPLASH_AUTH_FAILED') {
        res.status(statusCode).json({
          error:
            statusCode === 429
              ? 'Unsplash API rate limit reached. Please try again shortly.'
              : 'Unsplash API authentication failed. Check UNSPLASH_ACCESS_KEY.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to fetch photo from Unsplash right now.',
      });
    }
  }
  );

  // Mount Vite middlewares in dev, or serve static dist/ bundle in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kinbo Travel server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Kinbo Travel server:', err);
  process.exit(1);
});
