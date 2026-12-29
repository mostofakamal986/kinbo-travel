import { useMemo, useState } from 'react';
import {
  Eye,
  LayoutGrid,
  List,
  Search,
  Trash2,
} from 'lucide-react';
import { ExchangeRateMap, formatMoneyWithRates } from '../../lib/currencyRates';
import { AdminTripRecord } from '../../types/admin';
import { BudgetLevel, GeneratedTrip } from '../../types/planner';
import { CurrencyCode } from '../../types/travel';
import { UnsplashPhoto } from '../UnsplashPhoto';

interface AdminTripsSectionProps {
  trips: AdminTripRecord[];
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onPreviewTrip: (trip: GeneratedTrip) => void;
  onDeleteTrip: (id: string) => void;
}

export function AdminTripsSection({
  trips,
  currency,
  rates,
  onPreviewTrip,
  onDeleteTrip,
}: AdminTripsSectionProps) {
  const [search, setSearch] = useState('');
  const [budgetFilter, setBudgetFilter] = useState<'All' | BudgetLevel>('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trips.filter((item) => {
      const t = item.trip;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.toCity.city.toLowerCase().includes(q) ||
        t.fromCity.city.toLowerCase().includes(q) ||
        t.fromCity.airportCode.toLowerCase().includes(q) ||
        t.toCity.airportCode.toLowerCase().includes(q) ||
        item.userName.toLowerCase().includes(q) ||
        item.userEmail.toLowerCase().includes(q);
      const matchesBudget =
        budgetFilter === 'All' || t.config.budgetLevel === budgetFilter;
      return matchesQuery && matchesBudget;
    });
  }, [trips, search, budgetFilter]);

  return (
    <div className="space-y-5">
      {/* Search + Budget Filter + View Toggle */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by destination, route, or user name..."
            aria-label="Search generated trips"
            className="w-full rounded-full bg-white pl-11 pr-5 py-3 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={budgetFilter}
            onChange={(e) =>
              setBudgetFilter(e.target.value as 'All' | BudgetLevel)
            }
            aria-label="Filter by budget level"
            className="rounded-full bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none cursor-pointer"
          >
            <option value="All">All Budgets</option>
            <option value="Budget">Budget</option>
            <option value="Moderate">Moderate</option>
            <option value="Luxury">Luxury</option>
          </select>

          <div
            role="group"
            aria-label="Switch layout"
            className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)]"
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#0C1911] text-white'
                  : 'text-[#4B5A50] hover:text-[#0C1911]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#0C1911] text-white'
                  : 'text-[#4B5A50] hover:text-[#0C1911]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="rounded-[30px] bg-white p-4 sm:p-6 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)] overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="text-xs font-semibold text-[#4B5A50] border-b border-[#0C1911]/[0.07]">
                <th className="pb-3 pr-3">Trip</th>
                <th className="pb-3 pr-3">Route</th>
                <th className="pb-3 pr-3">Traveler</th>
                <th className="pb-3 pr-3">Budget</th>
                <th className="pb-3 pr-3">Est. Cost</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0C1911]/[0.05]">
              {filteredTrips.map((item) => {
                const isConfirming = confirmDeleteId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-[#F6F5EC]/60 transition-colors">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 rounded-[12px] overflow-hidden shrink-0 bg-[#DFECDF]">
                          <UnsplashPhoto
                            query={item.trip.heroImageQuery || item.trip.toCity.heroImageQuery || `${item.trip.toCity.city} ${item.trip.toCity.country}`}
                            alt={item.trip.title}
                            orientation="landscape"
                            useThumb
                            fallbackLabel={item.trip.toCity.airportCode}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-bold text-[#0C1911] truncate">
                            {item.trip.title}
                          </p>
                          <p className="text-xs text-[#4B5A50] tabular-nums">
                            {item.trip.config.durationDays} days ·{' '}
                            {item.trip.config.travelers} guests
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-[#ECEBE0] px-3 py-1 text-xs font-semibold text-[#0C1911] tabular-nums">
                        {item.trip.fromCity.airportCode} →{' '}
                        {item.trip.toCity.airportCode}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-[#0C1911]">
                        {item.userName}
                      </p>
                      <p className="text-xs text-[#4B5A50]">{item.userEmail}</p>
                    </td>
                    <td className="py-3.5 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-[#DFECDF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C1911]">
                        {item.trip.config.budgetLevel}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 font-display font-bold text-[#0C1911] tabular-nums whitespace-nowrap">
                      {formatMoneyWithRates(item.trip.budget.total, currency, rates, {
                        roundWhole: true,
                      })}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-full bg-[#ECEBE0] px-3 py-1.5 text-xs font-semibold text-[#0C1911] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteTrip(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-full bg-[#0C1911] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPreviewTrip(item.trip)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#BDD634] hover:bg-[#afc828] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Preview Plan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete ${item.trip.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#ECEBE0] hover:bg-[#FCF6B1] text-[#0C1911] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredTrips.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-sm text-[#4B5A50]"
                  >
                    No generated trips match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTrips.map((item) => {
            const isConfirming = confirmDeleteId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-[28px] bg-[#DFECDF] overflow-hidden shadow-[0_16px_36px_-22px_rgba(12,25,17,0.14)]"
              >
                <div className="relative h-44 w-full bg-[#c4d6c4]">
                  <UnsplashPhoto
                    query={item.trip.heroImageQuery || item.trip.toCity.heroImageQuery || `${item.trip.toCity.city} ${item.trip.toCity.country}`}
                    alt={item.trip.title}
                    orientation="landscape"
                    fallbackLabel={item.trip.toCity.city}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#0C1911]/80 px-3 py-1 text-[11px] font-bold text-white tabular-nums">
                    {item.trip.fromCity.airportCode} →{' '}
                    {item.trip.toCity.airportCode}
                  </span>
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
                    <h3 className="font-display font-bold text-lg text-[#0C1911]">
                      {item.trip.title}
                    </h3>
                    <p className="text-xs text-[#4B5A50] mt-0.5">
                      by {item.userName} · {item.trip.config.budgetLevel}
                    </p>
                    <p className="mt-2 font-display font-extrabold text-lg text-[#0C1911] tabular-nums">
                      {formatMoneyWithRates(item.trip.budget.total, currency, rates, {
                        roundWhole: true,
                      })}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#0C1911]/[0.08] flex items-center justify-between gap-2">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="flex-1 rounded-full bg-white py-2 text-xs font-semibold text-[#0C1911] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTrip(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="flex-1 rounded-full bg-[#0C1911] py-2 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onPreviewTrip(item.trip)}
                          className="flex-1 rounded-full bg-[#BDD634] hover:bg-[#afc828] py-2 px-3 text-xs font-semibold text-[#0C1911] cursor-pointer"
                        >
                          Preview Plan
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Delete ${item.trip.title}`}
                          className="h-9 w-9 rounded-full bg-white hover:bg-[#FCF6B1] inline-flex items-center justify-center text-[#0C1911] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
