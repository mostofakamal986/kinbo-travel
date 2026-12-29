import { useEffect, useState } from 'react';
import {
  fetchUnsplashPhoto,
  getCachedUnsplashPhoto,
  PhotoOrientation,
  UnsplashPhotoRecord,
} from '../lib/unsplashClient';

interface UnsplashPhotoProps {
  query: string;
  alt: string;
  orientation?: PhotoOrientation;
  useThumb?: boolean;
  className?: string;
  fallbackLabel?: string;
  fallbackGradient?: string;
  showCredit?: boolean;
  loading?: 'lazy' | 'eager';
}

function isSafeProfileUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'unsplash.com' || parsed.hostname === 'www.unsplash.com')
    );
  } catch {
    return false;
  }
}

/**
 * Renders real photography strictly fetched via the server-side Unsplash API route
 * (/api/unsplash-photo), cached in Supabase `destination_images`.
 * Never uses generated images or flat SVG placeholder illustrations.
 */
export function UnsplashPhoto({
  query,
  alt,
  orientation = 'landscape',
  useThumb = false,
  className = 'h-full w-full object-cover object-center',
  fallbackLabel,
  fallbackGradient = 'from-[#b9cec1] via-[#d7e6da] to-[#ecebe0]',
  showCredit = false,
  loading = 'lazy',
}: UnsplashPhotoProps) {
  const [photo, setPhoto] = useState<UnsplashPhotoRecord | null>(() =>
    getCachedUnsplashPhoto(query, orientation)
  );
  const [loadingState, setLoadingState] = useState<'idle' | 'loading' | 'error'>(
    () => (getCachedUnsplashPhoto(query, orientation) ? 'idle' : 'loading')
  );
  const [missingKey, setMissingKey] = useState(false);

  useEffect(() => {
    const cached = getCachedUnsplashPhoto(query, orientation);
    if (cached) {
      setPhoto(cached);
      setLoadingState('idle');
      setMissingKey(false);
      return;
    }

    let cancelled = false;
    setPhoto(null);
    setLoadingState('loading');
    setMissingKey(false);

    fetchUnsplashPhoto(query, orientation).then((result) => {
      if (cancelled) return;
      if (result.photo) {
        setPhoto(result.photo);
        setLoadingState('idle');
      } else {
        setPhoto(null);
        setLoadingState('error');
        setMissingKey(Boolean(result.missingKey));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [query, orientation]);

  if (photo) {
    const src = useThumb ? photo.thumbUrl : photo.imageUrl;
    return (
      <>
        <img
          src={src}
          alt={alt || photo.altDescription}
          referrerPolicy="no-referrer"
          loading={loading}
          onError={() => setLoadingState('error')}
          className={className}
        />
        {showCredit && photo.photographerName && (
          <div className="pointer-events-auto absolute bottom-3 right-3 z-10 rounded-full bg-[#0C1911]/55 backdrop-blur-sm px-2.5 py-1 text-[10px] font-medium text-white/90">
            Photo by{' '}
            {isSafeProfileUrl(photo.photographerUrl) ? (
              <a
                href={`${photo.photographerUrl}?utm_source=kinbo_travel&utm_medium=referral`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white"
              >
                {photo.photographerName}
              </a>
            ) : (
              photo.photographerName
            )}{' '}
            on Unsplash
          </div>
        )}
      </>
    );
  }

  if (loadingState === 'loading') {
    return (
      <div
        className={`h-full w-full bg-gradient-to-br ${fallbackGradient} animate-pulse`}
        aria-label={`Loading photo for ${fallbackLabel || alt}`}
      />
    );
  }

  return (
    <div
      className={`h-full w-full bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center p-4 text-center`}
      role="img"
      aria-label={alt}
    >
      <p className="font-display font-bold text-[#0C1911]/80 text-sm sm:text-base line-clamp-2">
        {fallbackLabel || alt}
      </p>
      <p className="mt-1 text-[11px] font-medium text-[#4B5A50]">
        {missingKey
          ? 'Set UNSPLASH_ACCESS_KEY on server'
          : 'Unsplash photo unavailable'}
      </p>
    </div>
  );
}
