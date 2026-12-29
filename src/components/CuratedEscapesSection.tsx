import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES, DESTINATION_ESCAPES, formatCurrency } from '../data/travelData';
import { CurrencyCode, DestinationCategory, DestinationEscape } from '../types/travel';
import { UnsplashPhoto } from './UnsplashPhoto';

interface CuratedEscapesSectionProps {
  currency: CurrencyCode;
  activeCategory: DestinationCategory;
  onCategoryChange: (category: DestinationCategory) => void;
  onViewSample: (escape: DestinationEscape) => void;
}

interface EscapeCardProps {
  escape: DestinationEscape;
  currency: CurrencyCode;
  onViewSample: (escape: DestinationEscape) => void;
}

function EscapeCard({ escape, currency, onViewSample }: EscapeCardProps) {
  const priceLabel = formatCurrency(escape.estimatedCostUSD, currency, {
    roundWhole: true,
  });

  return (
    <article className="group flex flex-col rounded-[30px] bg-[#DFECDF] overflow-hidden shadow-[0_18px_42px_-22px_rgba(12,25,17,0.16)] hover:shadow-[0_26px_54px_-22px_rgba(12,25,17,0.22)] hover:-translate-y-1 transition-all duration-300">
      {/* Photo with Smooth Curved Bottom Edge Mask blending into #DFECDF */}
      <div className="relative h-56 w-full overflow-hidden bg-[#c9dcc9]">
        <UnsplashPhoto
          query={escape.imageQuery}
          alt={`${escape.title} — ${escape.regionLabel}`}
          orientation="landscape"
          fallbackLabel={escape.country}
          fallbackGradient={escape.fallbackGradient}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Smooth subtle top scrim only for crisp corner readability */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0C1911]/25 to-transparent"
          aria-hidden="true"
        />

        {/* Curved organic SVG bottom edge mask blending seamlessly into #DFECDF */}
        <svg
          viewBox="0 0 400 44"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-9 block"
          aria-hidden="true"
        >
          <path
            d="M0,22 C110,48 290,0 400,26 L400,44 L0,44 Z"
            fill="#DFECDF"
          />
        </svg>
      </div>

      {/* Pale Sage Card Body */}
      <div className="flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
        <div>
          <p className="text-xs font-medium text-[#4B5A50]">
            {escape.regionLabel}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{escape.bestSeason}</span>
          </p>

          <h3 className="mt-1.5 font-display font-bold text-[20px] leading-snug text-[#0C1911] tracking-tight">
            {escape.title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-[#4B5A50] line-clamp-2">
            {escape.shortDescription}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-[#0C1911]/[0.08] flex items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[#4B5A50] tabular-nums">
              {escape.durationDays} days est.
            </p>
            <p className="font-display font-bold text-lg text-[#0C1911] tabular-nums leading-tight mt-0.5">
              {priceLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onViewSample(escape)}
            className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#0C1911] text-[#0C1911] hover:text-white text-xs font-semibold px-4 py-2.5 shadow-[0_6px_18px_-10px_rgba(12,25,17,0.18)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30"
          >
            <span>View Sample</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function CuratedEscapesSection({
  currency,
  activeCategory,
  onCategoryChange,
  onViewSample,
}: CuratedEscapesSectionProps) {
  const filteredEscapes =
    activeCategory === 'All'
      ? DESTINATION_ESCAPES
      : DESTINATION_ESCAPES.filter((escape) =>
          escape.categories.includes(activeCategory)
        );

  return (
    <section
      id="explore"
      className="w-full max-w-7xl mx-auto px-4 md:px-6 py-14 md:py-20 scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-9">
        <div>
          <h2 className="font-display font-extrabold text-3xl sm:text-[36px] tracking-[-0.025em] text-[#0C1911] leading-tight text-balance">
            Curated Escapes
          </h2>
          <p className="mt-2 text-[15px] sm:text-base text-[#4B5A50] max-w-[46ch]">
            Explore real sample itineraries crafted for unhurried mornings,
            scenic transfers, and memorable stays.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter escapes by style"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onCategoryChange(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25 ${
                  isSelected
                    ? 'bg-[#0C1911] text-white shadow-[0_8px_20px_-10px_rgba(12,25,17,0.35)]'
                    : 'bg-white text-[#4B5A50] hover:text-[#0C1911] hover:bg-[#ECEBE0] shadow-[0_6px_18px_-12px_rgba(12,25,17,0.1)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Grid: 4 cols desktop, 2 cols tablet, 1 col mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredEscapes.map((escape) => (
          <EscapeCard
            key={escape.id}
            escape={escape}
            currency={currency}
            onViewSample={onViewSample}
          />
        ))}
      </div>
    </section>
  );
}
