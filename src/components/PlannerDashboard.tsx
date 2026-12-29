import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Calendar,
  Coins,
  Compass,
  Minus,
  Plus,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  BUDGET_LEVELS,
  getCityById,
  PLANNER_CITIES,
} from '../data/plannerData';
import { formatCurrency } from '../data/travelData';
import { generateTripPlan } from '../data/tripGenerator';
import { useAuth } from '../context/AuthContext';
import {
  ActivityTag,
  BudgetLevel,
  GeneratedTrip,
  PlannerCity,
  PlannerConfig,
  TripDirection,
  TripScope,
} from '../types/planner';
import { CurrencyCode } from '../types/travel';
import { CityDropdown } from './CityDropdown';
import { DottedWorldMap } from './DottedWorldMap';
import { UnsplashPhoto } from './UnsplashPhoto';

interface PlannerDashboardProps {
  currency: CurrencyCode;
  currentTrip: GeneratedTrip;
  savedTrips: GeneratedTrip[];
  onTripGenerated: (trip: GeneratedTrip) => void;
  onViewItinerary: (trip: GeneratedTrip) => void;
  onOpenMyTrips?: () => void;
  onOpenCoinStore?: () => void;
  onRequireAuth: () => void;
  onRequireVerify: () => void;
  onNotify: (message: string) => void;
}

const MINI_DATE_OFFSETS = [-2, -1, 0, 1, 2, 3, 4];
const PLANNER_DRAFT_KEY = 'kinbo_travel_planner_draft_v1';

interface PlannerDraft {
  config: PlannerConfig;
  fromCity: PlannerCity;
  toCity: PlannerCity;
}

function isValidCity(value: unknown): value is PlannerCity {
  if (!value || typeof value !== 'object') return false;
  const c = value as Partial<PlannerCity>;
  return (
    typeof c.id === 'string' &&
    c.id.length > 0 &&
    typeof c.city === 'string' &&
    typeof c.country === 'string' &&
    typeof c.airportCode === 'string' &&
    typeof c.lat === 'number' &&
    typeof c.lng === 'number'
  );
}

function loadPlannerDraft(): PlannerDraft | null {
  try {
    const raw = window.localStorage.getItem(PLANNER_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlannerDraft>;
    if (
      !parsed ||
      !parsed.config ||
      !isValidCity(parsed.fromCity) ||
      !isValidCity(parsed.toCity)
    ) {
      return null;
    }
    const cfg = parsed.config;
    if (
      (cfg.scope !== 'international' && cfg.scope !== 'domestic') ||
      (cfg.direction !== 'round-trip' && cfg.direction !== 'one-way') ||
      typeof cfg.startDate !== 'string' ||
      typeof cfg.durationDays !== 'number' ||
      typeof cfg.travelers !== 'number'
    ) {
      return null;
    }
    return {
      config: {
        ...cfg,
        activities: Array.isArray(cfg.activities) ? cfg.activities : [],
      },
      fromCity: parsed.fromCity,
      toCity: parsed.toCity,
    };
  } catch {
    return null;
  }
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    !Number.isNaN(dt.getTime()) &&
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

function parseLocalIsoDate(isoDate: string): Date {
  if (isValidIsoDate(isoDate)) {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function shiftIsoDate(isoDate: string, days: number): Date {
  const d = parseLocalIsoDate(isoDate);
  d.setDate(d.getDate() + days);
  return d;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function PlannerDashboard({
  currency,
  currentTrip,
  savedTrips,
  onTripGenerated,
  onViewItinerary,
  onOpenMyTrips,
  onOpenCoinStore,
  onRequireAuth,
  onRequireVerify,
  onNotify,
}: PlannerDashboardProps) {
  const { user, deductCoins } = useAuth();

  const [initialDraft] = useState<PlannerDraft | null>(() => loadPlannerDraft());
  const [config, setConfig] = useState<PlannerConfig>(
    () => initialDraft?.config ?? currentTrip.config
  );
  const [selectedFromCity, setSelectedFromCity] = useState<PlannerCity>(
    () => initialDraft?.fromCity ?? currentTrip.fromCity
  );
  const [selectedToCity, setSelectedToCity] = useState<PlannerCity>(
    () => initialDraft?.toCity ?? currentTrip.toCity
  );
  const [generating, setGenerating] = useState(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const draft: PlannerDraft = {
        config,
        fromCity: selectedFromCity,
        toCity: selectedToCity,
      };
      window.localStorage.setItem(PLANNER_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, selectedFromCity, selectedToCity]);

  const fromCity = selectedFromCity;
  const toCity = selectedToCity;

  const fromCityOptions = useMemo(() => PLANNER_CITIES, []);
  const toCityOptions = useMemo(() => {
    if (config.scope === 'domestic') {
      const sameCountry = PLANNER_CITIES.filter(
        (c) => c.countryCode === fromCity.countryCode && c.id !== fromCity.id
      );
      return sameCountry.length > 0
        ? sameCountry
        : PLANNER_CITIES.filter((c) => c.id !== fromCity.id);
    }
    return PLANNER_CITIES.filter(
      (c) => c.countryCode !== fromCity.countryCode
    );
  }, [config.scope, fromCity.countryCode, fromCity.id]);

  const handleScopeChange = (scope: TripScope) => {
    setWarningMsg(null);
    if (scope === 'domestic') {
      const nextFrom = getCityById('dhaka');
      const nextTo = getCityById('coxs-bazar');
      setSelectedFromCity(nextFrom);
      setSelectedToCity(nextTo);
      setConfig((prev) => ({
        ...prev,
        scope,
        fromCityId: nextFrom.id,
        toCityId: nextTo.id,
        durationDays: 4,
      }));
    } else {
      const nextFrom = getCityById('kolkata');
      const nextTo = getCityById('munich');
      setSelectedFromCity(nextFrom);
      setSelectedToCity(nextTo);
      setConfig((prev) => ({
        ...prev,
        scope,
        fromCityId: nextFrom.id,
        toCityId: nextTo.id,
        durationDays: 7,
      }));
    }
  };

  const handleFromCityChange = (nextFrom: PlannerCity) => {
    setSelectedFromCity(nextFrom);
    let nextTo = selectedToCity;
    if (config.scope === 'domestic') {
      if (
        nextTo.countryCode !== nextFrom.countryCode ||
        nextTo.id === nextFrom.id
      ) {
        const match = PLANNER_CITIES.find(
          (c) => c.countryCode === nextFrom.countryCode && c.id !== nextFrom.id
        );
        if (match) {
          nextTo = match;
          setSelectedToCity(match);
        }
      }
    } else if (nextTo.countryCode === nextFrom.countryCode) {
      const match = PLANNER_CITIES.find(
        (c) => c.countryCode !== nextFrom.countryCode
      );
      if (match) {
        nextTo = match;
        setSelectedToCity(match);
      }
    }
    setConfig((prev) => ({
      ...prev,
      fromCityId: nextFrom.id,
      toCityId: nextTo.id,
    }));
  };

  const handleToCityChange = (nextTo: PlannerCity) => {
    setSelectedToCity(nextTo);
    setConfig((prev) => ({ ...prev, toCityId: nextTo.id }));
  };

  const handleSwapCities = () => {
    setSelectedFromCity(selectedToCity);
    setSelectedToCity(selectedFromCity);
    setConfig((prev) => ({
      ...prev,
      fromCityId: prev.toCityId,
      toCityId: prev.fromCityId,
    }));
  };

  const toggleActivity = (tag: ActivityTag) => {
    setConfig((prev) => {
      const exists = prev.activities.includes(tag);
      const next = exists
        ? prev.activities.filter((t) => t !== tag)
        : [...prev.activities, tag];
      return { ...prev, activities: next };
    });
  };

  const miniDates = useMemo(() => {
    return MINI_DATE_OFFSETS.map((offset) => {
      const d = shiftIsoDate(config.startDate, offset);
      return {
        iso: toIsoDate(d),
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        isActive: offset === 0,
      };
    });
  }, [config.startDate]);

  const handleGenerate = async () => {
    setWarningMsg(null);

    if (!user) {
      onRequireAuth();
      return;
    }
    if (!user.emailVerified) {
      setWarningMsg(
        'Please confirm your email address before generating an itinerary.'
      );
      onRequireVerify();
      return;
    }
    if (user.coins < 50) {
      setWarningMsg(
        `You need 50 coins to generate a trip. Current balance: ${user.coins} coins.`
      );
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch('/api/trip/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify({
          scope: config.scope,
          direction: config.direction,
          fromCityId: config.fromCityId,
          toCityId: config.toCityId,
          startDate: config.startDate,
          durationDays: config.durationDays,
          travelers: config.travelers,
          budgetLevel: config.budgetLevel,
          activities: config.activities,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        const message =
          response.status === 429
            ? payload.error ||
              'Too many requests. Please wait a minute and try again.'
            : payload.error || 'Could not generate trip right now. Please try again.';
        setWarningMsg(message);
        onNotify(message);
        return;
      }

      // Smooth generation pacing
      await new Promise((resolve) => window.setTimeout(resolve, 900));

      const deduction = deductCoins(50);
      if (!deduction.ok) {
        const msg = deduction.error || 'Could not deduct coins.';
        setWarningMsg(msg);
        onNotify(msg);
        return;
      }

      const generated = generateTripPlan(config, {
        fromCity: selectedFromCity,
        toCity: selectedToCity,
      });
      onTripGenerated(generated);
      onNotify(`Trip generated! 50 coins used (${user.coins - 50} left).`);
    } catch {
      const msg = 'Unable to reach the server right now. Please try again.';
      setWarningMsg(msg);
      onNotify(msg);
    } finally {
      setGenerating(false);
    }
  };

  const tripEstimate = formatCurrency(currentTrip.budget.total, currency, {
    roundWhole: true,
  });

  return (
    <section className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-6 pb-28 md:pt-8 md:pb-20">
      {/* Compact Dashboard Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <h1 className="font-display font-extrabold text-[28px] sm:text-[36px] tracking-[-0.03em] text-[#0C1911] leading-tight">
            AI Trip Planner
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-[#4B5A50]">
            Choose your route, pace, and interests — Kinbo crafts a calm,
            ready-to-travel itinerary.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onOpenMyTrips && (
            <button
              type="button"
              onClick={onOpenMyTrips}
              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#DFECDF] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>My Trips ({savedTrips.length})</span>
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={onOpenCoinStore}
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#FCF6B1] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Coins className="w-4 h-4 text-[#0C1911]" aria-hidden="true" />
              <span className="tabular-nums">{user.coins} Coins</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Desktop / Stacked Mobile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        {/* LEFT CONTROL PANEL (#ECEBE0 soft rounded route card) */}
        <div className="lg:col-span-5 xl:col-span-5 rounded-[32px] bg-[#ECEBE0] p-5 sm:p-6 shadow-[0_18px_42px_-22px_rgba(12,25,17,0.12)] space-y-5">
          {/* Crisp Halftone Matrix World Map */}
          <DottedWorldMap fromCity={fromCity} toCity={toCity} />

          {/* Dual Pill Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Toggle 1: International | Domestic */}
            <div
              role="group"
              aria-label="Trip scope"
              className="grid grid-cols-2 gap-1 rounded-full bg-[#E1E0D4] p-1"
            >
              {(['international', 'domestic'] as TripScope[]).map((scope) => {
                const active = config.scope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => handleScopeChange(scope)}
                    className={`rounded-full py-2 px-3 text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0C1911] text-white shadow-[0_6px_16px_-8px_rgba(12,25,17,0.3)]'
                        : 'text-[#4B5A50] hover:text-[#0C1911]'
                    }`}
                  >
                    {scope === 'international' ? 'International' : 'Domestic'}
                  </button>
                );
              })}
            </div>

            {/* Toggle 2: Round trip | One way */}
            <div
              role="group"
              aria-label="Trip direction"
              className="grid grid-cols-2 gap-1 rounded-full bg-[#E1E0D4] p-1"
            >
              {(['round-trip', 'one-way'] as TripDirection[]).map((dir) => {
                const active = config.direction === dir;
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, direction: dir }))}
                    className={`rounded-full py-2 px-3 text-xs font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#0C1911] shadow-[0_6px_14px_-8px_rgba(12,25,17,0.16)]'
                        : 'text-[#4B5A50] hover:text-[#0C1911]'
                    }`}
                  >
                    {dir === 'round-trip' ? 'Round trip' : 'One way'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Searchable From / Swap (Cleanly Centered Between) / To */}
          <div className="space-y-2.5">
            <CityDropdown
              label="From"
              cities={fromCityOptions}
              selectedCity={fromCity}
              onSelectCity={handleFromCityChange}
            />

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwapCities}
                aria-label="Swap departure and destination cities"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0C1911] shadow-[0_8px_20px_-10px_rgba(12,25,17,0.18)] hover:bg-[#BDD634] active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25"
              >
                <ArrowUpDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <CityDropdown
              label="To"
              cities={toCityOptions}
              selectedCity={toCity}
              countryCodeFilter={
                config.scope === 'domestic' ? fromCity.countryCode : undefined
              }
              onSelectCity={handleToCityChange}
            />
          </div>

          {/* Trip Dates & Travelers Pill Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] cursor-pointer">
              <Calendar
                className="w-4 h-4 text-[#4B5A50] shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-medium text-[#4B5A50] leading-none">
                  Start Date
                </span>
                <input
                  type="date"
                  value={config.startDate}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    if (!nextDate || !isValidIsoDate(nextDate)) return;
                    setConfig((prev) => ({ ...prev, startDate: nextDate }));
                  }}
                  className="mt-0.5 w-full bg-transparent text-xs font-semibold text-[#0C1911] focus:outline-none tabular-nums"
                />
              </div>
            </label>

            <div className="flex items-center justify-between gap-2 rounded-full bg-white px-4 py-2.5 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)]">
              <div className="flex items-center gap-2 min-w-0">
                <Users
                  className="w-4 h-4 text-[#4B5A50] shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block text-[10px] font-medium text-[#4B5A50] leading-none">
                    Travelers
                  </span>
                  <span className="block mt-0.5 text-xs font-semibold text-[#0C1911] tabular-nums">
                    {config.travelers}{' '}
                    {config.travelers === 1 ? 'Guest' : 'Guests'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Decrease travelers"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      travelers: Math.max(1, prev.travelers - 1),
                    }))
                  }
                  className="h-7 w-7 rounded-full bg-[#ECEBE0] hover:bg-[#DFECDF] inline-flex items-center justify-center text-[#0C1911] transition-colors cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  aria-label="Increase travelers"
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      travelers: Math.min(12, prev.travelers + 1),
                    }))
                  }
                  className="h-7 w-7 rounded-full bg-[#ECEBE0] hover:bg-[#DFECDF] inline-flex items-center justify-center text-[#0C1911] transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Trip Duration & Budget Level */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 px-1">
              <span className="text-xs font-semibold text-[#4B5A50]">
                Duration
              </span>
              <div className="flex items-center gap-1.5">
                {[3, 5, 7, 10].map((d) => {
                  const active = config.durationDays === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, durationDays: d }))
                      }
                      className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0C1911] text-white'
                          : 'bg-white text-[#4B5A50] hover:text-[#0C1911]'
                      }`}
                    >
                      {d}d
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#4B5A50] px-1 mb-2">
                Budget Level
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-full bg-[#E1E0D4] p-1">
                {BUDGET_LEVELS.map((lvl: BudgetLevel) => {
                  const active = config.budgetLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setConfig((prev) => ({ ...prev, budgetLevel: lvl }))
                      }
                      className={`rounded-full py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#0C1911] shadow-[0_6px_14px_-8px_rgba(12,25,17,0.16)]'
                          : 'text-[#4B5A50] hover:text-[#0C1911]'
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Horizontal Mini Date Strip with active #BDD634 lime circle */}
          <div>
            <span className="block text-xs font-semibold text-[#4B5A50] px-1 mb-2">
              Departure Window
            </span>
            <div className="grid grid-cols-7 gap-1 rounded-[22px] bg-white/80 p-2">
              {miniDates.map((item) => (
                <button
                  key={item.iso}
                  type="button"
                  onClick={() =>
                    setConfig((prev) => ({ ...prev, startDate: item.iso }))
                  }
                  className={`flex flex-col items-center justify-center py-2 rounded-full transition-all cursor-pointer ${
                    item.isActive
                      ? 'bg-[#BDD634] text-[#0C1911] shadow-[0_6px_14px_-8px_rgba(12,25,17,0.25)]'
                      : 'text-[#4B5A50] hover:bg-[#F6F5EC] hover:text-[#0C1911]'
                  }`}
                >
                  <span className="text-[10px] font-medium leading-none">
                    {item.dayName}
                  </span>
                  <span className="mt-1 text-xs font-bold tabular-nums leading-none">
                    {item.dayNum}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Multi-Select Activity Pills */}
          <div>
            <span className="block text-xs font-semibold text-[#4B5A50] px-1 mb-2">
              Activities
            </span>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_OPTIONS.map((tag) => {
                const selected = config.activities.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleActivity(tag)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#0C1911] text-white'
                        : 'bg-white text-[#4B5A50] hover:text-[#0C1911]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {warningMsg && (
            <div
              role="alert"
              className="rounded-[20px] bg-[#FCF6B1] px-4 py-3 text-xs font-semibold text-[#0C1911] leading-relaxed"
            >
              {warningMsg}
            </div>
          )}

          {/* Prominent Full-Width Lime Generate CTA */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] disabled:opacity-75 active:scale-[0.99] text-[#0C1911] font-semibold text-[15px] py-4 px-6 shadow-[0_14px_30px_-14px_rgba(12,25,17,0.25)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30"
          >
            <Sparkles
              className={`w-4 h-4 shrink-0 ${generating ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            />
            <span>
              {generating
                ? 'Crafting your itinerary…'
                : 'Generate Trip (-50 Coins)'}
            </span>
          </button>
        </div>

        {/* RIGHT FEATURED / GENERATED TRIP CARD */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-6">
          <div className="rounded-[32px] bg-[#DFECDF] overflow-hidden shadow-[0_24px_56px_-22px_rgba(12,25,17,0.18)]">
            {generating ? (
              <div className="p-8 sm:p-12 min-h-[500px] flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-full bg-[#BDD634] flex items-center justify-center shadow-[0_12px_28px_-12px_rgba(12,25,17,0.25)] animate-pulse mb-5">
                  <Sparkles className="w-7 h-7 text-[#0C1911]" />
                </div>
                <h2 className="font-display font-extrabold text-2xl text-[#0C1911]">
                  Building {fromCity.city} → {toCity.city}
                </h2>
                <p className="mt-2 text-sm text-[#4B5A50] max-w-sm">
                  Balancing {config.durationDays} days of stays, transit, dining,
                  and {config.activities.slice(0, 3).join(', ') || 'local gems'}{' '}
                  for {config.travelers}{' '}
                  {config.travelers === 1 ? 'guest' : 'guests'}.
                </p>
              </div>
            ) : (
              <>
                {/* Large Real Unsplash Photo with Smooth Curved Bottom Edge Mask */}
                <div className="relative h-72 sm:h-96 w-full bg-[#bdd2be] overflow-hidden">
                  <UnsplashPhoto
                    query={currentTrip.heroImageQuery || currentTrip.toCity.heroImageQuery || `${currentTrip.toCity.city} ${currentTrip.toCity.country} travel`}
                    alt={`${currentTrip.title} — ${currentTrip.toCity.city}`}
                    orientation="landscape"
                    fallbackLabel={currentTrip.toCity.city}
                    fallbackGradient="from-[#628378] via-[#9bb8a8] to-[#dfecdf]"
                    showCredit
                    loading="eager"
                    className="h-full w-full object-cover object-center"
                  />

                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0C1911]/35 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Rating Badge & Route Label */}
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-sm px-3.5 py-1.5 text-xs font-bold text-[#0C1911] shadow-[0_8px_20px_-10px_rgba(12,25,17,0.2)] tabular-nums">
                      <Star
                        className="w-3.5 h-3.5 fill-[#0C1911] text-[#0C1911]"
                        aria-hidden="true"
                      />
                      <span>{currentTrip.rating.toFixed(1)}</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C1911]/80 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap">
                      <span>{currentTrip.fromCity.airportCode}</span>
                      <span aria-hidden="true">→</span>
                      <span>{currentTrip.toCity.airportCode}</span>
                    </span>
                  </div>

                  {/* Smooth Curved SVG Bottom Edge Mask */}
                  <svg
                    viewBox="0 0 800 56"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-12 block"
                    aria-hidden="true"
                  >
                    <path
                      d="M0,26 C220,62 560,0 800,32 L800,56 L0,56 Z"
                      fill="#DFECDF"
                    />
                  </svg>
                </div>

                {/* Soft Sage Body */}
                <div className="px-6 sm:px-8 pt-2 pb-7 sm:pb-8">
                  <p className="text-xs font-semibold text-[#4B5A50]">
                    {currentTrip.toCity.regionLabel} ·{' '}
                    {currentTrip.config.budgetLevel} Pace
                  </p>

                  <h2 className="mt-1.5 font-display font-extrabold text-[30px] sm:text-[38px] leading-[1.1] tracking-[-0.03em] text-[#0C1911]">
                    {currentTrip.title}
                  </h2>

                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5A50] max-w-[54ch]">
                    {currentTrip.summary}
                  </p>

                  {/* Stat Pills Row */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums shadow-[0_6px_16px_-10px_rgba(12,25,17,0.12)]">
                      {currentTrip.config.durationDays} Days
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums shadow-[0_6px_16px_-10px_rgba(12,25,17,0.12)]">
                      {tripEstimate} est.
                    </span>
                    <span className="inline-flex items-center rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0C1911] tabular-nums shadow-[0_6px_16px_-10px_rgba(12,25,17,0.12)]">
                      {currentTrip.config.travelers}{' '}
                      {currentTrip.config.travelers === 1 ? 'Guest' : 'Guests'}
                    </span>
                  </div>

                  {/* City Chips & Primary CTA */}
                  <div className="mt-6 pt-5 border-t border-[#0C1911]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {currentTrip.stopCities.map((cityName) => (
                        <span
                          key={cityName}
                          className="rounded-full bg-[#ECEBE0]/85 px-3 py-1 text-xs font-medium text-[#0C1911]"
                        >
                          {cityName}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewItinerary(currentTrip)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] active:scale-[0.98] text-[#0C1911] font-semibold text-sm px-6 py-3 shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>View Full Itinerary</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Saved Trips Strip (appears once user saves itineraries) */}
          {savedTrips.length > 0 && (
            <div className="rounded-[28px] bg-white p-5 sm:p-6 shadow-[0_14px_34px_-22px_rgba(12,25,17,0.12)]">
              <div className="flex items-center gap-2 mb-4">
                <Bookmark
                  className="w-4 h-4 text-[#0C1911]"
                  aria-hidden="true"
                />
                <h3 className="font-display font-bold text-base text-[#0C1911]">
                  Saved Trips ({savedTrips.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedTrips.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => onViewItinerary(trip)}
                    className="flex items-center gap-3.5 rounded-[20px] bg-[#F6F5EC] hover:bg-[#DFECDF] p-2.5 text-left transition-colors cursor-pointer"
                  >
                    <div className="h-14 w-14 rounded-[14px] overflow-hidden shrink-0 bg-[#c9dcc9]">
                      <UnsplashPhoto
                        query={trip.heroImageQuery || trip.toCity.heroImageQuery || `${trip.toCity.city} ${trip.toCity.country}`}
                        alt={trip.title}
                        orientation="squarish"
                        useThumb
                        fallbackLabel={trip.toCity.city}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold text-sm text-[#0C1911] truncate">
                        {trip.title}
                      </p>
                      <p className="text-xs text-[#4B5A50] truncate tabular-nums">
                        {trip.config.durationDays} days ·{' '}
                        {formatCurrency(trip.budget.total, currency, {
                          roundWhole: true,
                        })}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
