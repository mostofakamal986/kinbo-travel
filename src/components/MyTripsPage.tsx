import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Compass,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { ExchangeRateMap, formatMoneyWithRates } from '../lib/currencyRates';
import { GeneratedTrip } from '../types/planner';
import { CurrencyCode } from '../types/travel';
import { UnsplashPhoto } from './UnsplashPhoto';

type SortOption = 'newest' | 'budget-asc' | 'duration-desc';

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest',
  'budget-asc': 'Budget: Low to High',
  'duration-desc': 'Duration',
};

interface MyTripsPageProps {
  trips: GeneratedTrip[];
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onOpenTrip: (trip: GeneratedTrip) => void;
  onDeleteTrip: (tripId: string) => void;
  onCreateNewTrip: () => void;
}

export function MyTripsPage({
  trips,
  currency,
  rates,
  onOpenTrip,
  onDeleteTrip,
  onCreateNewTrip,
}: MyTripsPageProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = trips.filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.toCity.city.toLowerCase().includes(q) ||
        t.toCity.country.toLowerCase().includes(q) ||
        t.fromCity.city.toLowerCase().includes(q) ||
        t.fromCity.airportCode.toLowerCase().includes(q) ||
        t.toCity.airportCode.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'budget-asc') {
      return [...list].sort((a, b) => a.budget.total - b.budget.total);
    }
    if (sortBy === 'duration-desc') {
      return [...list].sort(
        (a, b) => b.config.durationDays - a.config.durationDays
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [trips, search, sortBy]);

  return (
    <section className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-6 pb-28 md:pt-8 md:pb-20">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display font-extrabold text-[30px] sm:text-[36px] tracking-[-0.03em] text-[#0C1911] leading-tight">
              My Trips
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#DFECDF] px-3.5 py-1 text-xs font-semibold text-[#0C1911] tabular-nums whitespace-nowrap">
              {trips.length} {trips.length === 1 ? 'Saved Trip' : 'Saved Trips'}
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[#4B5A50]">
            Revisit saved itineraries, compare budgets, or start your next route.
          </p>
        </div>

        {/* Search Pill + Sort Dropdown */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by destination or route..."
              aria-label="Search saved trips"
              className="w-full rounded-full bg-white pl-11 pr-4 py-2.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </div>

          <div className="relative shrink-0" ref={sortRef}>
            <button
              type="button"
              onClick={() => setSortOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              className="w-full sm:w-auto inline-flex items-center justify-between gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] hover:bg-[#ECEBE0] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{SORT_LABELS[sortBy]}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#4B5A50] transition-transform ${
                  sortOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {sortOpen && (
              <div
                role="listbox"
                aria-label="Sort trips"
                className="absolute right-0 mt-2 w-48 rounded-[20px] bg-white p-1.5 shadow-[0_20px_44px_-14px_rgba(12,25,17,0.22)] z-30 animate-fade-in"
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => {
                  const selected = sortBy === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setSortBy(option);
                        setSortOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-[14px] px-3 py-2 text-sm transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#DFECDF] text-[#0C1911] font-semibold'
                          : 'text-[#4B5A50] hover:bg-[#F6F5EC] hover:text-[#0C1911]'
                      }`}
                    >
                      <span>{SORT_LABELS[option]}</span>
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {trips.length === 0 ? (
        <div className="rounded-[32px] bg-[#ECEBE0] px-6 py-16 sm:py-20 text-center flex flex-col items-center">
          <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center shadow-[0_12px_28px_-14px_rgba(12,25,17,0.14)] mb-5">
            <Compass className="w-8 h-8 text-[#0C1911]" strokeWidth={1.6} />
          </div>
          <h2 className="font-display font-extrabold text-2xl text-[#0C1911]">
            No trips planned yet
          </h2>
          <p className="mt-2 text-sm sm:text-[15px] text-[#4B5A50] max-w-md">
            Generate your first personalized itinerary with the AI Trip Planner
            and save it here to revisit anytime.
          </p>
          <button
            type="button"
            onClick={onCreateNewTrip}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] font-semibold text-sm sm:text-[15px] px-7 py-3.5 shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Your First Trip</span>
          </button>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="rounded-[28px] bg-white px-6 py-14 text-center shadow-[0_12px_28px_-18px_rgba(12,25,17,0.1)]">
          <p className="font-display font-bold text-lg text-[#0C1911]">
            No matching trips found
          </p>
          <p className="mt-1 text-sm text-[#4B5A50]">
            Try searching another city, country, or airport code.
          </p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="mt-4 rounded-full bg-[#ECEBE0] hover:bg-[#DFECDF] px-5 py-2 text-xs font-semibold text-[#0C1911] transition-colors cursor-pointer"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => {
            const isConfirmingDelete = confirmDeleteId === trip.id;
            const formattedBudget = formatMoneyWithRates(
              trip.budget.total,
              currency,
              rates,
              { roundWhole: true }
            );

            return (
              <article
                key={trip.id}
                className="group flex flex-col rounded-[30px] bg-[#DFECDF] overflow-hidden shadow-[0_18px_42px_-22px_rgba(12,25,17,0.16)] hover:shadow-[0_24px_50px_-20px_rgba(12,25,17,0.22)] transition-all duration-300"
              >
                {/* Photo with curved bottom SVG mask flowing into #DFECDF */}
                <div className="relative h-52 w-full bg-[#c4d8c4] overflow-hidden">
                  <UnsplashPhoto
                    query={trip.heroImageQuery || trip.toCity.heroImageQuery || `${trip.toCity.city} ${trip.toCity.country} travel`}
                    alt={`${trip.title} — ${trip.toCity.city}`}
                    orientation="landscape"
                    fallbackLabel={trip.toCity.city}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0C1911]/30 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute top-4 left-4 inline-flex items-center rounded-full bg-[#0C1911]/82 backdrop-blur-sm px-3 py-1 text-[11px] font-bold text-white tabular-nums">
                    {trip.fromCity.airportCode} → {trip.toCity.airportCode}
                  </span>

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

                {/* Sage Card Body */}
                <div className="flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
                  <div>
                    <h2 className="font-display font-bold text-xl text-[#0C1911] tracking-tight">
                      {trip.title}
                    </h2>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#4B5A50]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {trip.config.startDate} · {trip.config.durationDays}d
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        {trip.config.travelers}{' '}
                        {trip.config.travelers === 1 ? 'Guest' : 'Guests'}
                      </span>
                    </div>

                    <p className="mt-3 font-display font-extrabold text-xl text-[#0C1911] tabular-nums">
                      {formattedBudget}
                      <span className="ml-1.5 text-xs font-medium font-body text-[#4B5A50]">
                        estimated
                      </span>
                    </p>
                  </div>

                  {/* Actions Row with Inline Delete Confirmation */}
                  <div className="mt-5 pt-4 border-t border-[#0C1911]/[0.08]">
                    {isConfirmingDelete ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0C1911]">
                          Delete this trip?
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full bg-white hover:bg-[#ECEBE0] px-3 py-1.5 text-xs font-semibold text-[#0C1911] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTrip(trip.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-full bg-[#0C1911] hover:bg-[#1a2f22] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenTrip(trip)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] font-semibold text-xs sm:text-sm py-2.5 px-4 shadow-[0_8px_18px_-10px_rgba(12,25,17,0.2)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Open Plan</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(trip.id)}
                          aria-label={`Delete ${trip.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white hover:bg-[#FCF6B1] text-[#0C1911] transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
