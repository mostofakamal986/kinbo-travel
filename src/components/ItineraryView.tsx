import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Hotel,
  Lightbulb,
  MapPin,
  Share2,
  Star,
} from 'lucide-react';
import { formatCurrency } from '../data/travelData';
import { GeneratedTrip } from '../types/planner';
import { CurrencyCode } from '../types/travel';
import { LeafletRouteMap } from './LeafletRouteMap';
import { UnsplashPhoto } from './UnsplashPhoto';

type ItineraryTab = 'itinerary' | 'budget' | 'map' | 'hotels';

interface ItineraryViewProps {
  trip: GeneratedTrip;
  currency: CurrencyCode;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (trip: GeneratedTrip) => void;
  onShare: (trip: GeneratedTrip) => void;
}

const TAB_ITEMS: { id: ItineraryTab; label: string }[] = [
  { id: 'itinerary', label: 'Day-by-Day Itinerary' },
  { id: 'budget', label: 'Budget Breakdown' },
  { id: 'map', label: 'Interactive Map' },
  { id: 'hotels', label: 'Hotels & Tips' },
];

export function ItineraryView({
  trip,
  currency,
  isSaved,
  onBack,
  onToggleSave,
  onShare,
}: ItineraryViewProps) {
  const [activeTab, setActiveTab] = useState<ItineraryTab>('itinerary');
  const [expandedDays, setExpandedDays] = useState<number[]>(() =>
    trip.days.slice(0, 3).map((d) => d.day)
  );
  const [activePinOrder, setActivePinOrder] = useState<number | null>(null);

  const toggleDay = (dayNumber: number) => {
    setExpandedDays((prev) =>
      prev.includes(dayNumber)
        ? prev.filter((d) => d !== dayNumber)
        : [...prev, dayNumber]
    );
  };

  const budgetRows = [
    {
      label: 'Transport & Flights',
      hint: `${trip.fromCity.airportCode} → ${trip.toCity.airportCode} · ${
        trip.config.direction === 'round-trip' ? 'Round trip' : 'One way'
      }`,
      amount: trip.budget.transport,
    },
    {
      label: 'Accommodation',
      hint: `${trip.config.durationDays} nights · ${trip.config.budgetLevel} tier`,
      amount: trip.budget.accommodation,
    },
    {
      label: 'Food & Dining',
      hint: `Cafés, markets & dinners for ${trip.config.travelers}`,
      amount: trip.budget.food,
    },
    {
      label: 'Activities & Entry',
      hint: 'Guided walks, museums & excursions',
      amount: trip.budget.activities,
    },
    {
      label: 'Miscellaneous Buffer',
      hint: 'Local transit, tips & essentials',
      amount: trip.budget.miscellaneous,
    },
  ];

  const totalLabel = formatCurrency(trip.budget.total, currency, {
    roundWhole: true,
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-4 pb-32 md:pb-20">
      {/* Curved Hero Destination Photo with Floating Action Pills */}
      <div className="rounded-[32px] bg-[#DFECDF] overflow-hidden shadow-[0_24px_56px_-22px_rgba(12,25,17,0.18)]">
        <div className="relative h-64 sm:h-80 md:h-[360px] w-full bg-[#b8cfb8] overflow-hidden">
          <UnsplashPhoto
            query={trip.heroImageQuery || trip.toCity.heroImageQuery || `${trip.toCity.city} ${trip.toCity.country} panorama`}
            alt={`${trip.title} hero panorama`}
            orientation="landscape"
            fallbackLabel={trip.toCity.city}
            fallbackGradient="from-[#628378] via-[#9bb8a8] to-[#dfecdf]"
            showCredit
            loading="eager"
            className="h-full w-full object-cover object-center"
          />

          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0C1911]/40 to-transparent"
            aria-hidden="true"
          />

          {/* Floating Back / Save Trip / Share Pills */}
          <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-6 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-sm px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-10px_rgba(12,25,17,0.22)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(trip)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold shadow-[0_8px_22px_-10px_rgba(12,25,17,0.22)] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSaved
                    ? 'bg-[#BDD634] text-[#0C1911]'
                    : 'bg-white/95 hover:bg-white text-[#0C1911]'
                }`}
              >
                {isSaved ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isSaved ? 'Saved' : 'Save Trip'}</span>
              </button>

              <button
                type="button"
                onClick={() => onShare(trip)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-sm px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-10px_rgba(12,25,17,0.22)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Share</span>
              </button>
            </div>
          </div>

          {/* Smooth Curved Bottom SVG Edge */}
          <svg
            viewBox="0 0 1200 64"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-12 sm:h-14 block"
            aria-hidden="true"
          >
            <path
              d="M0,28 C340,72 820,0 1200,36 L1200,64 L0,64 Z"
              fill="#DFECDF"
            />
          </svg>
        </div>

        <div className="px-6 sm:px-9 pt-1 pb-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#4B5A50]">
              {trip.fromCity.city} → {trip.toCity.city} ·{' '}
              {trip.config.direction === 'round-trip' ? 'Round trip' : 'One way'}
            </p>
            <h1 className="mt-1 font-display font-extrabold text-[30px] sm:text-[40px] tracking-[-0.03em] text-[#0C1911] leading-tight">
              {trip.title}
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-[#4B5A50] max-w-[60ch]">
              {trip.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums">
              {trip.config.durationDays} Days
            </span>
            <span className="rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums">
              {trip.config.travelers}{' '}
              {trip.config.travelers === 1 ? 'Guest' : 'Guests'}
            </span>
            <span className="rounded-full bg-[#FCF6B1] px-4 py-2 text-xs sm:text-sm font-bold text-[#0C1911] tabular-nums">
              {totalLabel} est.
            </span>
          </div>
        </div>
      </div>

      {/* Segmented White Pill Tab Bar */}
      <div className="mt-7 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        <div
          role="tablist"
          aria-label="Itinerary sections"
          className="inline-flex items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_10px_28px_-14px_rgba(12,25,17,0.14)] min-w-max"
        >
          {TAB_ITEMS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0C1911] text-white shadow-[0_8px_18px_-10px_rgba(12,25,17,0.3)]'
                    : 'text-[#4B5A50] hover:text-[#0C1911] hover:bg-[#F6F5EC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="mt-7">
        {/* 1. DAY-BY-DAY ITINERARY */}
        {activeTab === 'itinerary' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-8 space-y-4">
              {trip.days.map((day) => {
                const isOpen = expandedDays.includes(day.day);
                return (
                  <div
                    key={day.day}
                    className="rounded-[28px] bg-white shadow-[0_14px_34px_-22px_rgba(12,25,17,0.12)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleDay(day.day)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F6F5EC]/55 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="inline-flex h-11 min-w-[68px] items-center justify-center rounded-full bg-[#DFECDF] px-3 font-display font-bold text-xs text-[#0C1911] whitespace-nowrap shrink-0 tabular-nums">
                          Day {day.day}
                        </span>
                        <div className="min-w-0">
                          <h2 className="font-display font-bold text-base sm:text-lg text-[#0C1911] truncate">
                            {day.title}
                          </h2>
                          <p className="text-xs text-[#4B5A50] truncate">
                            {day.dateLabel} · {day.area}
                          </p>
                        </div>
                      </div>

                      <ChevronDown
                        className={`w-5 h-5 text-[#4B5A50] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-6 pt-1 space-y-3.5">
                        {day.activities.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex flex-col sm:flex-row gap-4 rounded-[22px] bg-[#F6F5EC] p-3.5 sm:p-4"
                          >
                            <div className="w-full sm:w-28 h-36 sm:h-24 rounded-[16px] overflow-hidden shrink-0 bg-[#DFECDF]">
                              <UnsplashPhoto
                                query={activity.imageQuery || `${trip.toCity.city} ${activity.category} ${activity.locationName}`}
                                alt={activity.title}
                                orientation="landscape"
                                useThumb
                                fallbackLabel={activity.locationName}
                                className="h-full w-full object-cover"
                              />
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0C1911] tabular-nums">
                                    <Clock
                                      className="w-3 h-3 text-[#4B5A50]"
                                      aria-hidden="true"
                                    />
                                    <span>{activity.time}</span>
                                  </span>

                                  <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-2.5 py-1 text-[11px] font-semibold text-[#0C1911] tabular-nums whitespace-nowrap">
                                    Est.{' '}
                                    {formatCurrency(
                                      activity.estimatedCostUSD,
                                      currency,
                                      { roundWhole: true }
                                    )}
                                  </span>
                                </div>

                                <h3 className="font-display font-bold text-[15px] sm:text-base text-[#0C1911]">
                                  {activity.title}
                                </h3>
                                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#4B5A50]">
                                  {activity.description}
                                </p>
                              </div>

                              <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#4B5A50]">
                                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>{activity.locationName}</span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Sticky Sage Summary Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-28">
              <div className="rounded-[30px] bg-[#DFECDF] p-6 shadow-[0_18px_40px_-22px_rgba(12,25,17,0.14)]">
                <p className="text-xs font-semibold text-[#4B5A50]">
                  Quick Trip Summary
                </p>
                <p className="mt-1 font-display font-extrabold text-[32px] text-[#0C1911] tabular-nums leading-tight">
                  {totalLabel}
                </p>
                <p className="text-xs text-[#4B5A50]">
                  Total estimated for {trip.config.travelers}{' '}
                  {trip.config.travelers === 1 ? 'guest' : 'guests'}
                </p>

                <div className="mt-5 pt-4 border-t border-[#0C1911]/[0.08] space-y-2.5 text-sm">
                  {budgetRows.slice(0, 4).map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-[#4B5A50] truncate">{row.label}</span>
                      <span className="font-semibold text-[#0C1911] tabular-nums shrink-0">
                        {formatCurrency(row.amount, currency, { roundWhole: true })}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('budget')}
                  className="mt-6 w-full rounded-full bg-white hover:bg-[#0C1911] text-[#0C1911] hover:text-white text-sm font-semibold py-3 px-5 transition-colors cursor-pointer"
                >
                  Open Full Breakdown
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* 2. BUDGET BREAKDOWN */}
        {activeTab === 'budget' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-7 space-y-3.5">
              {budgetRows.map((row) => {
                const pct = Math.max(
                  4,
                  Math.round((row.amount / Math.max(1, trip.budget.total)) * 100)
                );
                return (
                  <div
                    key={row.label}
                    className="rounded-[24px] bg-white p-5 sm:p-6 shadow-[0_12px_28px_-20px_rgba(12,25,17,0.12)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0C1911]">
                          {row.label}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4B5A50] mt-0.5">
                          {row.hint}
                        </p>
                      </div>
                      <span className="font-display font-extrabold text-lg sm:text-xl text-[#0C1911] tabular-nums shrink-0">
                        {formatCurrency(row.amount, currency, { roundWhole: true })}
                      </span>
                    </div>

                    <div className="mt-4 h-2 w-full rounded-full bg-[#ECEBE0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#BDD634]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sticky #DFECDF Sage Total Card (Desktop) */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-[32px] bg-[#DFECDF] p-7 shadow-[0_20px_46px_-22px_rgba(12,25,17,0.15)]">
                <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-3 py-1 text-xs font-semibold text-[#0C1911]">
                  Total Estimated Cost
                </span>
                <p className="mt-4 font-display font-extrabold text-[40px] sm:text-[44px] tracking-tight text-[#0C1911] tabular-nums leading-none">
                  {totalLabel}
                </p>
                <p className="mt-2 text-sm text-[#4B5A50]">
                  Approx.{' '}
                  <strong className="text-[#0C1911] tabular-nums">
                    {formatCurrency(
                      trip.budget.total / Math.max(1, trip.config.travelers),
                      currency,
                      { roundWhole: true }
                    )}
                  </strong>{' '}
                  per traveler · {trip.config.durationDays} days
                </p>

                <div className="mt-6 pt-5 border-t border-[#0C1911]/[0.08] space-y-2.5 text-sm">
                  {budgetRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-[#4B5A50]">{row.label}</span>
                      <span className="font-semibold text-[#0C1911] tabular-nums">
                        {formatCurrency(row.amount, currency, { roundWhole: true })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* 3. INTERACTIVE LEAFLET MAP */}
        {activeTab === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <LeafletRouteMap
                stops={trip.mapStops}
                activeStopOrder={activePinOrder}
                onSelectStop={(order) => setActivePinOrder(order)}
              />
            </div>

            <div className="lg:col-span-4 space-y-2.5">
              <div className="flex items-center justify-between px-1 mb-1">
                <h3 className="font-display font-bold text-lg text-[#0C1911]">
                  Route Stops
                </h3>
                {activePinOrder !== null && (
                  <button
                    type="button"
                    onClick={() => setActivePinOrder(null)}
                    className="text-xs font-semibold text-[#4B5A50] hover:text-[#0C1911] cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>

              {trip.mapStops.map((stop) => {
                const selected = activePinOrder === stop.order;
                return (
                  <button
                    key={stop.order}
                    type="button"
                    onClick={() => setActivePinOrder(stop.order)}
                    className={`w-full flex items-center gap-3.5 rounded-[22px] p-3.5 text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#DFECDF] shadow-[0_10px_22px_-14px_rgba(12,25,17,0.16)]'
                        : 'bg-white hover:bg-[#ECEBE0]/75'
                    }`}
                  >
                    <span
                      className={`h-8 w-8 rounded-full font-display font-extrabold text-xs inline-flex items-center justify-center shrink-0 tabular-nums ${
                        selected
                          ? 'bg-[#BDD634] text-[#0C1911]'
                          : 'bg-[#0C1911] text-white'
                      }`}
                    >
                      {stop.order}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#0C1911] truncate">
                        {stop.title}
                      </p>
                      <p className="text-xs text-[#4B5A50] truncate">
                        {stop.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. HOTELS & TIPS */}
        {activeTab === 'hotels' && (
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-5">
                <Hotel className="w-5 h-5 text-[#0C1911]" aria-hidden="true" />
                <h2 className="font-display font-extrabold text-2xl text-[#0C1911]">
                  Curated Stays
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {trip.hotels.map((hotel) => (
                  <article
                    key={hotel.id}
                    className="flex flex-col rounded-[28px] bg-[#DFECDF] overflow-hidden shadow-[0_16px_36px_-22px_rgba(12,25,17,0.15)]"
                  >
                    <div className="relative h-44 w-full bg-[#c4d6c4]">
                      <UnsplashPhoto
                        query={hotel.imageQuery || `${trip.toCity.city} boutique hotel ${hotel.tier}`}
                        alt={hotel.name}
                        orientation="landscape"
                        useThumb
                        fallbackLabel={hotel.name}
                        className="h-full w-full object-cover"
                      />
                      <svg
                        viewBox="0 0 400 36"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-7 block"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,18 C120,40 280,0 400,22 L400,36 L0,36 Z"
                          fill="#DFECDF"
                        />
                      </svg>
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-5 pt-1 pb-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#4B5A50]">
                          <span className="font-semibold">{hotel.tier}</span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#0C1911] tabular-nums">
                            <Star
                              className="w-3 h-3 fill-[#0C1911]"
                              aria-hidden="true"
                            />
                            {hotel.rating.toFixed(1)}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display font-bold text-[17px] text-[#0C1911] leading-snug">
                          {hotel.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#4B5A50]">
                          {hotel.neighborhood} · {hotel.perk}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#0C1911]/[0.08]">
                        <span className="font-display font-extrabold text-lg text-[#0C1911] tabular-nums">
                          {formatCurrency(hotel.nightlyRateUSD, currency, {
                            roundWhole: true,
                          })}
                        </span>
                        <span className="ml-1 text-xs text-[#4B5A50]">
                          / night est.
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] bg-[#ECEBE0] p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb
                  className="w-5 h-5 text-[#0C1911]"
                  aria-hidden="true"
                />
                <h2 className="font-display font-extrabold text-2xl text-[#0C1911]">
                  Practical Local Tips
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trip.tips.map((tip, idx) => (
                  <div
                    key={idx}
                    className="rounded-[22px] bg-white p-5 shadow-[0_8px_22px_-16px_rgba(12,25,17,0.12)]"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FCF6B1] font-display font-bold text-xs text-[#0C1911] mb-3 tabular-nums">
                      {idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[#4B5A50]">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Pastel Yellow Total Bar on Budget Breakdown */}
      {activeTab === 'budget' && (
        <div className="md:hidden fixed bottom-[84px] inset-x-4 z-30">
          <div className="rounded-full bg-[#FCF6B1] px-5 py-3 shadow-[0_12px_28px_-10px_rgba(12,25,17,0.22)] flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#0C1911]">
              Total Estimated Cost
            </span>
            <span className="font-display font-extrabold text-base text-[#0C1911] tabular-nums">
              {totalLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
