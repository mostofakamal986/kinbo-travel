import { useEffect } from 'react';
import { Calendar, MapPin, Plane, X } from 'lucide-react';
import { formatCurrency } from '../data/travelData';
import { CurrencyCode, DestinationEscape } from '../types/travel';
import { UnsplashPhoto } from './UnsplashPhoto';

interface SampleTripModalProps {
  escape: DestinationEscape | null;
  currency: CurrencyCode;
  onClose: () => void;
  onPlanThisTrip: (escape: DestinationEscape) => void;
}

export function SampleTripModal({
  escape,
  currency,
  onClose,
  onPlanThisTrip,
}: SampleTripModalProps) {
  useEffect(() => {
    if (!escape) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [escape, onClose]);

  if (!escape) return null;

  const formattedBudget = formatCurrency(escape.estimatedCostUSD, currency, {
    roundWhole: true,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0C1911]/35 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-trip-title"
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[32px] bg-[#F6F5EC] shadow-[0_32px_80px_-24px_rgba(12,25,17,0.38)] animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Pill */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sample itinerary"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0C1911] shadow-[0_8px_20px_-8px_rgba(12,25,17,0.2)] hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Photo Header with Curved Mask into Sage Surface */}
        <div className="relative h-56 sm:h-64 w-full bg-[#c9dcc9] overflow-hidden">
          <UnsplashPhoto
            query={escape.imageQuery}
            alt={`${escape.title} preview`}
            orientation="landscape"
            fallbackLabel={escape.country}
            fallbackGradient={escape.fallbackGradient}
            showCredit
            loading="eager"
            className="h-full w-full object-cover"
          />

          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0C1911]/30 to-transparent"
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 640 48"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-10 block"
            aria-hidden="true"
          >
            <path
              d="M0,20 C190,52 450,0 640,28 L640,48 L0,48 Z"
              fill="#DFECDF"
            />
          </svg>
        </div>

        {/* Sage Intro Block */}
        <div className="bg-[#DFECDF] px-6 sm:px-8 pt-1 pb-6">
          <p className="text-xs font-semibold text-[#4B5A50]">
            Sample Preview · {escape.regionLabel}
          </p>
          <h3
            id="sample-trip-title"
            className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-[#0C1911] tracking-tight"
          >
            {escape.title}
          </h3>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#4B5A50]">
            {escape.shortDescription}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-[20px] bg-white/80 px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-[#4B5A50] inline-flex items-center gap-1">
                <Plane className="w-3 h-3" aria-hidden="true" /> Route
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#0C1911] truncate">
                {escape.routeOrigin}
              </p>
            </div>
            <div className="rounded-[20px] bg-white/80 px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-[#4B5A50] inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" aria-hidden="true" /> Duration
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums">
                {escape.durationDays} Days
              </p>
            </div>
            <div className="rounded-[20px] bg-white/80 px-3.5 py-2.5">
              <p className="text-[11px] font-medium text-[#4B5A50]">Est. Cost</p>
              <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#0C1911] tabular-nums">
                {formattedBudget}
              </p>
            </div>
          </div>
        </div>

        {/* 3-Day Sample Itinerary Breakdown */}
        <div className="px-6 sm:px-8 py-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display font-bold text-lg text-[#0C1911]">
              Opening 3-Day Rhythm
            </h4>
            <span className="text-xs font-medium text-[#4B5A50]">
              {escape.flightEstimate}
            </span>
          </div>

          <div className="space-y-3">
            {escape.sampleDays.map((day) => (
              <div
                key={day.day}
                className="rounded-[24px] bg-white p-5 shadow-[0_8px_22px_-16px_rgba(12,25,17,0.14)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center rounded-full bg-[#DFECDF] px-2.5 py-0.5 text-xs font-semibold text-[#0C1911] tabular-nums">
                      Day {day.day}
                    </span>
                    <h5 className="font-display font-bold text-[15px] text-[#0C1911]">
                      {day.title}
                    </h5>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-[#4B5A50]">
                    <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{day.stayArea}</span>
                  </span>
                </div>

                <ul className="space-y-1.5 text-sm text-[#4B5A50]">
                  {day.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#BDD634] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-[#4B5A50]">
              Interactive customization &amp; full multi-day generation launch in
              the next build phase.
            </p>
            <button
              type="button"
              onClick={() => onPlanThisTrip(escape)}
              className="inline-flex items-center justify-center rounded-full bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] text-sm font-semibold px-6 py-3 shadow-[0_10px_24px_-12px_rgba(12,25,17,0.2)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Customize This Route
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
