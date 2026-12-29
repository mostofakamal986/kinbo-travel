import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2, MapPin, Search } from 'lucide-react';
import {
  buildPlannerCityFromPlace,
  GeocodedPlace,
  searchLocationsWorldwide,
} from '../lib/geocoding';
import { PlannerCity } from '../types/planner';

interface CityDropdownProps {
  label: string;
  cities: PlannerCity[];
  selectedCity: PlannerCity;
  countryCodeFilter?: string;
  placeholder?: string;
  onSelectCity: (city: PlannerCity) => void;
}

export function CityDropdown({
  label,
  cities,
  selectedCity,
  countryCodeFilter,
  placeholder,
  onSelectCity,
}: CityDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<GeocodedPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setSearch('');
    }
  }, [open]);

  // Instant local suggestions + debounced worldwide OpenStreetMap Nominatim search
  useEffect(() => {
    if (!open) return;

    const cc = (countryCodeFilter || '').toUpperCase();
    const localBase = cities
      .filter((c) => !cc || c.countryCode.toUpperCase() === cc)
      .slice(0, 8)
      .map(
        (c): GeocodedPlace => ({
          id: c.id,
          city: c.city,
          country: c.country,
          countryCode: c.countryCode,
          airportCode: c.airportCode,
          regionLabel: c.regionLabel,
          displayLabel: `${c.city}, ${c.country}`,
          lat: c.lat,
          lng: c.lng,
          source: 'local',
        })
      );

    const trimmed = search.trim();
    if (trimmed.length < 2) {
      setResults(localBase);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    const timer = window.setTimeout(async () => {
      const found = await searchLocationsWorldwide(trimmed, {
        countryCodeFilter: cc || undefined,
        localFallback: cities,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setResults(found);
        setSearching(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, search, cities, countryCodeFilter]);

  const handleChoose = (place: GeocodedPlace) => {
    const existingLocal = cities.find((c) => c.id === place.id);
    onSelectCity(existingLocal ?? buildPlannerCityFromPlace(place));
    setOpen(false);
    setSearch('');
  };

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 rounded-full bg-white px-5 py-3 text-left shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634] transition-all cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-8 w-8 rounded-full bg-[#DFECDF] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 text-[#0C1911]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#4B5A50] leading-none">
              {label}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#0C1911] truncate">
              {selectedCity
                ? `${selectedCity.city}, ${selectedCity.country}`
                : 'Search any city or country'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedCity && (
            <span className="text-[11px] font-bold text-[#4B5A50] bg-[#ECEBE0] rounded-full px-2 py-0.5 tabular-nums">
              {selectedCity.airportCode}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#4B5A50] transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={`${label} options`}
          className="absolute left-0 right-0 mt-2 rounded-[24px] bg-white p-2 shadow-[0_24px_50px_-14px_rgba(12,25,17,0.24)] z-50 animate-fade-in"
        >
          <div className="relative px-1 pb-2">
            <Search
              className="pointer-events-none absolute left-4 top-2.5 w-3.5 h-3.5 text-[#4B5A50]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                placeholder ||
                (countryCodeFilter
                  ? `Search any city inside ${selectedCity?.country || 'this country'}...`
                  : 'Search any city, town, or country...')
              }
              className="w-full rounded-full bg-[#F6F5EC] pl-9 pr-9 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/75 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
            {searching && (
              <Loader2
                className="absolute right-4 top-2.5 w-3.5 h-3.5 text-[#4B5A50] animate-spin"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
            {results.map((place) => {
              const selected =
                place.id === selectedCity?.id ||
                (place.city.toLowerCase() === selectedCity?.city.toLowerCase() &&
                  place.countryCode === selectedCity?.countryCode);
              return (
                <button
                  key={place.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleChoose(place)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[14px] text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#DFECDF] text-[#0C1911]'
                      : 'text-[#0C1911] hover:bg-[#F6F5EC]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {place.city}
                    </p>
                    <p className="text-xs text-[#4B5A50] truncate">
                      {place.regionLabel || place.country}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold text-[#4B5A50] tabular-nums">
                      {place.airportCode}
                    </span>
                    {selected && (
                      <Check
                        className="w-4 h-4 text-[#0C1911]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}

            {!searching && results.length === 0 && (
              <p className="px-3.5 py-4 text-xs text-[#4B5A50] text-center">
                {search.trim().length >= 2
                  ? `No places found for "${search}". Try another city or town.`
                  : 'Type any city, town, or country name to search worldwide.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
