/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminPanel } from './components/admin/AdminPanel';
import { AuthPage } from './components/AuthPage';
import { CoinStorePage } from './components/CoinStorePage';
import { ConfirmEmailPage } from './components/ConfirmEmailPage';
import { CuratedEscapesSection } from './components/CuratedEscapesSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ItineraryView } from './components/ItineraryView';
import {
  ContactPage,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from './components/LegalPages';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MyTripsPage } from './components/MyTripsPage';
import { PlannerDashboard } from './components/PlannerDashboard';
import { PricingSection } from './components/PricingSection';
import { ProfilePage } from './components/ProfilePage';
import { SampleTripModal } from './components/SampleTripModal';
import { VerificationBanner } from './components/VerificationBanner';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  createInitialAdminTrips,
  DEFAULT_PLATFORM_SETTINGS,
  INITIAL_ADMIN_PAYMENTS,
  INITIAL_ADMIN_USERS,
} from './data/adminSeedData';
import { DESTINATION_ESCAPES } from './data/travelData';
import { generateTripPlan } from './data/tripGenerator';
import {
  ExchangeRateMap,
  fetchAllExchangeRates,
  STATIC_FALLBACK_RATES,
} from './lib/currencyRates';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  AdminPaymentRecord,
  AdminTripRecord,
  AdminUserRecord,
  PlatformSettings,
} from './types/admin';
import { AuthFormMode } from './types/auth';
import { GeneratedTrip } from './types/planner';
import {
  CoinPricingTier,
  CurrencyCode,
  DestinationCategory,
  DestinationEscape,
  NavSectionId,
} from './types/travel';

type AppPageView =
  | 'landing'
  | 'auth'
  | 'confirm-email'
  | 'planner'
  | 'itinerary'
  | 'my-trips'
  | 'coin-store'
  | 'profile'
  | 'admin'
  | 'privacy'
  | 'terms'
  | 'contact';

const SAVED_TRIPS_KEY = 'kinbo_travel_saved_trips_v1';
const GENERATED_TRIPS_KEY = 'kinbo_travel_generated_trips_v1';
const CURRENT_TRIP_KEY = 'kinbo_travel_current_trip_v1';
const PLATFORM_SETTINGS_KEY = 'kinbo_travel_platform_settings_v1';
const DEMO_ADMIN_KEY = 'kinbo_travel_demo_admin_v1';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function stringToDeterministicUuid(input: string): string {
  if (UUID_RE.test(input)) return input;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  let h3 = 0x9e3779b9 ^ input.length;
  let h4 = 0x85ebca6b ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822507);
    h4 = Math.imul(h4 ^ ch, 3266489909);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  const raw = `${hex(h1)}${hex(h2)}${hex(h3)}${hex(h4)}`;
  return `${raw.slice(0, 8)}-${raw.slice(8, 12)}-4${raw.slice(13, 16)}-a${raw.slice(17, 20)}-${raw.slice(20, 32)}`;
}

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getPathForView(view: AppPageView, tripId?: string | null): string {
  switch (view) {
    case 'planner':
      return '/planner';
    case 'my-trips':
      return '/trips';
    case 'coin-store':
      return '/coins';
    case 'profile':
      return '/profile';
    case 'admin':
      return '/admin';
    case 'auth':
      return '/auth';
    case 'confirm-email':
      return '/confirm-email';
    case 'itinerary':
      return tripId ? `/itinerary/${encodeURIComponent(tripId)}` : '/planner';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    case 'contact':
      return '/contact';
    case 'landing':
    default:
      return '/';
  }
}

function parseAppRoute(
  pathname: string,
  hash: string
): { view: AppPageView; tripId?: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/itinerary/')) {
    const id = decodeURIComponent(clean.slice('/itinerary/'.length));
    if (id) return { view: 'itinerary', tripId: id };
    return { view: 'planner' };
  }
  switch (clean) {
    case '/planner':
      return { view: 'planner' };
    case '/trips':
    case '/my-trips':
      return { view: 'my-trips' };
    case '/coins':
    case '/coin-store':
      return { view: 'coin-store' };
    case '/profile':
      return { view: 'profile' };
    case '/admin':
      return { view: 'admin' };
    case '/auth':
      return { view: 'auth' };
    case '/confirm-email':
      return { view: 'confirm-email' };
    case '/privacy':
      return { view: 'privacy' };
    case '/terms':
      return { view: 'terms' };
    case '/contact':
      return { view: 'contact' };
    default: {
      if (hash && hash.startsWith('#trip=')) {
        const legacyId = decodeURIComponent(hash.slice('#trip='.length));
        if (legacyId) return { view: 'itinerary', tripId: legacyId };
      }
      return { view: 'landing' };
    }
  }
}

const DEFAULT_FEATURED_TRIP: GeneratedTrip = generateTripPlan({
  scope: 'international',
  direction: 'round-trip',
  fromCityId: 'kolkata',
  toCityId: 'munich',
  startDate: '2027-01-12',
  durationDays: 7,
  travelers: 4,
  budgetLevel: 'Moderate',
  activities: ['Culture', 'Food', 'Nature'],
});

function loadTripList(key: string): GeneratedTrip[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as GeneratedTrip[]) : [];
  } catch {
    return [];
  }
}

function loadCurrentTrip(): GeneratedTrip {
  try {
    const raw = window.localStorage.getItem(CURRENT_TRIP_KEY);
    if (!raw) return DEFAULT_FEATURED_TRIP;
    const parsed = JSON.parse(raw) as Partial<GeneratedTrip>;
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      parsed.fromCity &&
      parsed.toCity &&
      parsed.config &&
      Array.isArray(parsed.days)
    ) {
      return parsed as GeneratedTrip;
    }
    return DEFAULT_FEATURED_TRIP;
  } catch {
    return DEFAULT_FEATURED_TRIP;
  }
}

function loadDemoAdminFlag(): boolean {
  try {
    return window.localStorage.getItem(DEMO_ADMIN_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadSafePlatformSettings(): PlatformSettings {
  try {
    const raw = window.localStorage.getItem(PLATFORM_SETTINGS_KEY);
    if (!raw) return DEFAULT_PLATFORM_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PlatformSettings>;
    return {
      ...DEFAULT_PLATFORM_SETTINGS,
      ...parsed,
      // Never hydrate gateway key placeholders from browser storage
      stripePublicPlaceholder: '',
      sslcommerzStorePlaceholder: '',
      razorpayKeyPlaceholder: '',
    };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

async function persistTripToSupabase(userId: string, trip: GeneratedTrip) {
  if (!isSupabaseConfigured || !supabase) return;
  const dbId = stringToDeterministicUuid(trip.id);
  try {
    await supabase.from('trips').upsert(
      {
        id: dbId,
        user_id: userId,
        title: trip.title,
        scope: trip.config.scope,
        direction: trip.config.direction,
        from_city: trip.fromCity.city,
        from_code: trip.fromCity.airportCode,
        to_city: trip.toCity.city,
        to_code: trip.toCity.airportCode,
        start_date: trip.config.startDate,
        duration_days: Math.max(1, Math.min(30, Math.round(trip.config.durationDays))),
        travelers: Math.max(1, Math.min(12, Math.round(trip.config.travelers))),
        budget_level: trip.config.budgetLevel,
        estimated_total_usd: Math.max(0, Number(trip.budget.total) || 0),
        hero_image_url: trip.heroImage || '',
        itinerary_json: { ...trip, id: dbId },
      },
      { onConflict: 'id' }
    );
  } catch {
    // Keep local persistence active even if remote table write fails
  }
}

async function deleteTripFromSupabase(userId: string, tripId: string) {
  if (!isSupabaseConfigured || !supabase) return;
  const dbId = stringToDeterministicUuid(tripId);
  try {
    await supabase.from('trips').delete().eq('id', dbId).eq('user_id', userId);
  } catch {
    // Ignore transient network errors
  }
}

function KinboAppShell() {
  const { user, loading, isDemoMode, transactions, signOut } = useAuth();

  const initialRouteRef = useRef<{ view: AppPageView; tripId?: string } | null>(
    null
  );
  if (!initialRouteRef.current) {
    initialRouteRef.current = parseAppRoute(
      window.location.pathname,
      window.location.hash
    );
  }

  const [savedTrips, setSavedTrips] = useState<GeneratedTrip[]>(() =>
    loadTripList(SAVED_TRIPS_KEY)
  );
  const [generatedTrips, setGeneratedTrips] = useState<GeneratedTrip[]>(() =>
    loadTripList(GENERATED_TRIPS_KEY)
  );
  const [currentTrip, setCurrentTrip] = useState<GeneratedTrip>(() =>
    loadCurrentTrip()
  );
  const [adminTrips, setAdminTrips] = useState<AdminTripRecord[]>(() =>
    createInitialAdminTrips()
  );

  const findTripById = useCallback(
    (tripId: string | undefined): GeneratedTrip | null => {
      if (!tripId) return null;
      return (
        savedTrips.find((t) => t.id === tripId) ||
        generatedTrips.find((t) => t.id === tripId) ||
        (currentTrip.id === tripId ? currentTrip : null) ||
        adminTrips.find((a) => a.trip.id === tripId)?.trip ||
        (DEFAULT_FEATURED_TRIP.id === tripId ? DEFAULT_FEATURED_TRIP : null)
      );
    },
    [adminTrips, currentTrip, generatedTrips, savedTrips]
  );

  const [pageView, setPageView] = useState<AppPageView>(
    () => initialRouteRef.current?.view ?? 'landing'
  );
  const [activeItineraryTripId, setActiveItineraryTripId] = useState<
    string | null
  >(() => initialRouteRef.current?.tripId ?? null);
  const [activeItineraryTrip, setActiveItineraryTrip] =
    useState<GeneratedTrip | null>(() => {
      const r = initialRouteRef.current;
      if (r?.view !== 'itinerary') return null;
      if (!r.tripId) return loadCurrentTrip();
      const saved = loadTripList(SAVED_TRIPS_KEY);
      const gen = loadTripList(GENERATED_TRIPS_KEY);
      const curr = loadCurrentTrip();
      return (
        saved.find((t) => t.id === r.tripId) ||
        gen.find((t) => t.id === r.tripId) ||
        (curr.id === r.tripId ? curr : null) ||
        createInitialAdminTrips().find((a) => a.trip.id === r.tripId)?.trip ||
        (DEFAULT_FEATURED_TRIP.id === r.tripId ? DEFAULT_FEATURED_TRIP : curr)
      );
    });

  const [returnToAdmin, setReturnToAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<AuthFormMode>('signup');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [rates, setRates] = useState<ExchangeRateMap>(STATIC_FALLBACK_RATES);
  const [ratesSource, setRatesSource] = useState<'live' | 'fallback'>('fallback');
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [activeCategory, setActiveCategory] = useState<DestinationCategory>('All');
  const [selectedEscape, setSelectedEscape] = useState<DestinationEscape | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin Console state (Part 5)
  const [demoAdminEnabled, setDemoAdminEnabled] = useState<boolean>(() =>
    loadDemoAdminFlag()
  );
  const [adminUsers, setAdminUsers] =
    useState<AdminUserRecord[]>(INITIAL_ADMIN_USERS);
  const [adminPayments] = useState<AdminPaymentRecord[]>(INITIAL_ADMIN_PAYMENTS);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(
    () => loadSafePlatformSettings()
  );

  const navigateTo = useCallback(
    (
      nextView: AppPageView,
      options?: { trip?: GeneratedTrip | null; replace?: boolean }
    ) => {
      const targetTripId =
        nextView === 'itinerary'
          ? options?.trip?.id ?? activeItineraryTripId ?? currentTrip.id
          : null;

      if (nextView === 'itinerary' && options?.trip) {
        setActiveItineraryTrip(options.trip);
        setActiveItineraryTripId(options.trip.id);
      }

      setPageView(nextView);

      const nextPath = getPathForView(nextView, targetTripId);
      if (window.location.pathname !== nextPath) {
        if (options?.replace) {
          window.history.replaceState({ view: nextView, tripId: targetTripId }, '', nextPath);
        } else {
          window.history.pushState({ view: nextView, tripId: targetTripId }, '', nextPath);
        }
      }
    },
    [activeItineraryTripId, currentTrip.id]
  );

  // Keep browser Back/Forward buttons synced with React view state
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseAppRoute(window.location.pathname, window.location.hash);
      setPageView(parsed.view);
      if (parsed.view === 'itinerary') {
        const matched = findTripById(parsed.tripId);
        if (matched) {
          setActiveItineraryTrip(matched);
          setActiveItineraryTripId(matched.id);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [findTripById]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  useEffect(() => {
    const handleGlobalToast = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail === 'string' && detail.trim()) {
        showToast(detail);
      }
    };
    window.addEventListener('kinbo:toast', handleGlobalToast);
    return () => window.removeEventListener('kinbo:toast', handleGlobalToast);
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllExchangeRates().then((res) => {
      if (!active) return;
      setRates(res.rates);
      setRatesSource(res.source === 'fallback' ? 'fallback' : 'live');
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user?.defaultCurrency) {
      setCurrency(user.defaultCurrency);
    }
  }, [user?.defaultCurrency]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(savedTrips));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedTrips]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        GENERATED_TRIPS_KEY,
        JSON.stringify(generatedTrips.slice(0, 30))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [generatedTrips]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURRENT_TRIP_KEY, JSON.stringify(currentTrip));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentTrip]);

  useEffect(() => {
    if (!isDemoMode) return;
    try {
      window.localStorage.setItem(
        DEMO_ADMIN_KEY,
        demoAdminEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [demoAdminEnabled, isDemoMode]);

  // Hydrate user trips from Supabase when live cloud DB is configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !user) return;
    const sb = supabase;
    let active = true;

    sb.from('trips')
      .select('id, itinerary_json, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const remoteTrips: GeneratedTrip[] = [];
        for (const row of data) {
          const json = row.itinerary_json as Partial<GeneratedTrip> | null;
          if (
            json &&
            json.fromCity &&
            json.toCity &&
            json.config &&
            Array.isArray(json.days)
          ) {
            remoteTrips.push({
              ...(json as GeneratedTrip),
              id: String(row.id),
              createdAt: String(row.created_at || json.createdAt || new Date().toISOString()),
            });
          }
        }
        if (remoteTrips.length === 0) return;

        setSavedTrips((prev) => {
          const seen = new Set(remoteTrips.map((t) => t.id));
          return [...remoteTrips, ...prev.filter((t) => !seen.has(t.id))];
        });
        setGeneratedTrips((prev) => {
          const seen = new Set(remoteTrips.map((t) => t.id));
          return [...remoteTrips, ...prev.filter((t) => !seen.has(t.id))];
        });

        if (activeItineraryTripId) {
          const matched = remoteTrips.find((t) => t.id === activeItineraryTripId);
          if (matched) {
            setActiveItineraryTrip(matched);
          }
        }
      });

    return () => {
      active = false;
    };
  }, [activeItineraryTripId, user]);

  useEffect(() => {
    if (pageView !== 'landing') return;
    const sections: NavSectionId[] = ['home', 'explore', 'how-it-works', 'pricing'];

    const handleScroll = () => {
      const scrollMarker = window.scrollY + 180;
      let current: NavSectionId = 'home';

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pageView]);

  useEffect(() => {
    if (!loading && !user && pageView === 'confirm-email') {
      navigateTo('auth', { replace: true });
    }
  }, [loading, navigateTo, user, pageView]);

  // Combine demo payments with any real test purchases made during this session
  const mergedPayments = useMemo<AdminPaymentRecord[]>(() => {
    const liveAsAdmin: AdminPaymentRecord[] = transactions.map((tx) => ({
      id: tx.id,
      userId: tx.userId,
      userName: user?.fullName || 'Traveler',
      userEmail: user?.email || 'traveler@example.com',
      coins: tx.coins,
      amountUSD: tx.amountUSD,
      currency: tx.currency,
      discountPercent:
        tx.coins >= 2000
          ? 35
          : tx.coins >= 1000
          ? 28
          : tx.coins >= 500
          ? 20
          : tx.coins >= 200
          ? 10
          : 0,
      description: tx.description,
      mode: tx.mode,
      status: tx.status,
      gateway: 'Test Gateway',
      createdAt: tx.createdAt,
    }));
    return [...liveAsAdmin, ...adminPayments];
  }, [transactions, adminPayments, user]);

  // Combine active user into Admin users table when signed in
  const mergedUsers = useMemo<AdminUserRecord[]>(() => {
    if (!user) return adminUsers;
    if (adminUsers.some((u) => u.id === user.id || u.email === user.email)) {
      return adminUsers;
    }
    return [
      {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        country: user.country,
        coins: user.coins,
        role: user.role ?? 'user',
        emailVerified: user.emailVerified,
        isBanned: Boolean(user.isBanned),
        createdAt: user.createdAt,
      },
      ...adminUsers,
    ];
  }, [adminUsers, user]);

  const scrollToTopInstant = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleNavigate = (section: NavSectionId) => {
    setReturnToAdmin(false);
    navigateTo('landing');
    setActiveSection(section);
    window.setTimeout(() => {
      if (section === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 0);
  };

  const handleOpenPlanner = () => {
    setReturnToAdmin(false);
    navigateTo('planner');
    scrollToTopInstant();
  };

  const handleOpenMyTrips = () => {
    setReturnToAdmin(false);
    navigateTo('my-trips');
    scrollToTopInstant();
  };

  const handleOpenCoinStore = () => {
    setReturnToAdmin(false);
    navigateTo('coin-store');
    scrollToTopInstant();
  };

  const handleOpenProfile = () => {
    setReturnToAdmin(false);
    navigateTo('profile');
    scrollToTopInstant();
  };

  const handleOpenAdmin = () => {
    navigateTo('admin');
    scrollToTopInstant();
  };

  const handleOpenLegal = (type: 'privacy' | 'terms' | 'contact') => {
    setReturnToAdmin(false);
    navigateTo(type);
    scrollToTopInstant();
  };

  const handleToggleDemoAdmin = () => {
    if (!isDemoMode) return;
    setDemoAdminEnabled(true);
    navigateTo('admin');
    scrollToTopInstant();
  };

  const handleOpenAuth = (mode: AuthFormMode = 'signup') => {
    if (user && !user.emailVerified) {
      navigateTo('confirm-email');
      scrollToTopInstant();
      return;
    }
    setAuthMode(mode);
    navigateTo('auth');
    scrollToTopInstant();
  };

  const handleOpenAccountAction = () => {
    if (!user) {
      handleOpenAuth('signin');
      return;
    }
    if (!user.emailVerified) {
      navigateTo('confirm-email');
      scrollToTopInstant();
      return;
    }
    handleOpenProfile();
  };

  const handleSelectPricingTier = (tier: CoinPricingTier) => {
    if (tier.isFree && !user) {
      handleOpenAuth('signup');
      return;
    }
    handleOpenCoinStore();
  };

  const handleToggleSaveTrip = (trip: GeneratedTrip) => {
    setSavedTrips((prev) => {
      const exists = prev.some((t) => t.id === trip.id);
      if (exists) {
        if (user) void deleteTripFromSupabase(user.id, trip.id);
        showToast('Removed from saved trips.');
        return prev.filter((t) => t.id !== trip.id);
      }
      if (user) void persistTripToSupabase(user.id, trip);
      showToast('Trip saved to My Trips.');
      return [trip, ...prev];
    });
  };

  const handleDeleteTrip = (tripId: string) => {
    if (user) void deleteTripFromSupabase(user.id, tripId);
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
    setGeneratedTrips((prev) => prev.filter((t) => t.id !== tripId));
    showToast('Trip deleted from My Trips.');
  };

  const handleShareTrip = async (trip: GeneratedTrip) => {
    const shareUrl = `${window.location.origin}/itinerary/${encodeURIComponent(
      trip.id
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Shareable itinerary link copied!');
    } catch {
      showToast('Link ready: ' + shareUrl);
    }
  };

  const handleSavePlatformSettings = () => {
    try {
      const safeToPersist: PlatformSettings = {
        ...platformSettings,
        stripePublicPlaceholder: '',
        sslcommerzStorePlaceholder: '',
        razorpayKeyPlaceholder: '',
      };
      window.localStorage.setItem(
        PLATFORM_SETTINGS_KEY,
        JSON.stringify(safeToPersist)
      );
    } catch {
      // Ignore storage quota errors
    }
    showToast('Platform settings saved.');
  };

  const handleAdminUpdateUser = (
    userId: string,
    nextCoins: number,
    nextRole: 'user' | 'admin'
  ) => {
    setAdminUsers((prev) => {
      const exists = prev.some((u) => u.id === userId);
      if (exists) {
        return prev.map((u) =>
          u.id === userId ? { ...u, coins: nextCoins, role: nextRole } : u
        );
      }
      if (user && user.id === userId) {
        return [
          {
            id: user.id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            country: user.country,
            coins: nextCoins,
            role: nextRole,
            emailVerified: user.emailVerified,
            isBanned: Boolean(user.isBanned),
            createdAt: user.createdAt,
          },
          ...prev,
        ];
      }
      return prev;
    });
    showToast('User balance and role updated.');
  };

  const handleAdminToggleBan = (userId: string) => {
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBanned: !u.isBanned } : u))
    );
    showToast('User status updated.');
  };

  const handleSignOut = async () => {
    await signOut();
    navigateTo('landing');
    showToast('You have been signed out.');
  };

  const canShowAdminLink = isDemoMode
    ? demoAdminEnabled
    : user?.role === 'admin';

  if (pageView === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onBackToHome={() => {
          navigateTo('landing');
          scrollToTopInstant();
        }}
        onNeedsConfirmation={() => {
          navigateTo('confirm-email');
          scrollToTopInstant();
        }}
        onAuthenticated={() => {
          navigateTo('planner');
          scrollToTopInstant();
          showToast('Signed in! Ready to plan your next trip.');
        }}
      />
    );
  }

  if (pageView === 'confirm-email') {
    return (
      <ConfirmEmailPage
        onBackToHome={() => {
          navigateTo('landing');
          scrollToTopInstant();
        }}
        onVerified={() => {
          navigateTo('planner');
          scrollToTopInstant();
          showToast('Email confirmed! 150 free coins unlocked.');
        }}
        onChangeEmail={() => {
          setAuthMode('signup');
          navigateTo('auth');
          scrollToTopInstant();
        }}
      />
    );
  }

  if (pageView === 'admin') {
    return (
      <>
        <AdminPanel
          demoAdminEnabled={demoAdminEnabled}
          users={mergedUsers}
          payments={mergedPayments}
          trips={adminTrips}
          settings={platformSettings}
          currency={currency}
          rates={rates}
          onCurrencyChange={setCurrency}
          onUpdateUserCoinsAndRole={handleAdminUpdateUser}
          onToggleBan={handleAdminToggleBan}
          onPreviewTrip={(trip) => {
            setReturnToAdmin(true);
            navigateTo('itinerary', { trip });
            scrollToTopInstant();
          }}
          onDeleteTrip={(id) => {
            setAdminTrips((prev) => prev.filter((t) => t.id !== id));
            showToast('Trip removed from admin log.');
          }}
          onSettingsChange={setPlatformSettings}
          onSaveSettings={handleSavePlatformSettings}
          onBackToWebsite={() => {
            navigateTo('landing');
            scrollToTopInstant();
          }}
          onNotify={showToast}
        />

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-[#0C1911] text-white px-5 py-3 text-sm font-medium shadow-[0_18px_38px_-12px_rgba(12,25,17,0.38)] animate-modal-rise whitespace-nowrap max-w-[90vw]"
          >
            <CheckCircle2
              className="w-4 h-4 text-[#BDD634] shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  const headerActiveKey: NavSectionId | 'planner' =
    pageView === 'planner' || pageView === 'itinerary' || pageView === 'my-trips'
      ? 'planner'
      : pageView === 'coin-store'
      ? 'pricing'
      : activeSection;

  return (
    <div className="min-h-screen bg-[#F6F5EC] text-[#0C1911] flex flex-col">
      {/* Unified Sticky Top Shell: Verification Banner + Header with zero overlap */}
      <div className="sticky top-0 z-40 w-full">
        <VerificationBanner
          onOpenConfirmPage={() => {
            navigateTo('confirm-email');
            scrollToTopInstant();
          }}
        />
        <Header
          activeSection={headerActiveKey}
          currency={currency}
          rates={rates}
          user={user}
          embeddedInStickyShell
          showAdminAction={canShowAdminLink}
          onCurrencyChange={setCurrency}
          onNavigate={handleNavigate}
          onOpenPlanner={handleOpenPlanner}
          onOpenMyTrips={handleOpenMyTrips}
          onOpenCoinStore={handleOpenCoinStore}
          onOpenProfile={handleOpenProfile}
          onOpenAdmin={handleOpenAdmin}
          onOpenAuth={(mode) => handleOpenAuth(mode ?? 'signup')}
          onOpenConfirmEmail={() => {
            navigateTo('confirm-email');
            scrollToTopInstant();
          }}
          onSignOut={handleSignOut}
        />
      </div>

      <main className="flex-1">
        {pageView === 'landing' && (
          <>
            <HeroSection
              currency={currency}
              onStartPlanning={handleOpenPlanner}
              onSeeSampleTrip={() => setSelectedEscape(DESTINATION_ESCAPES[0])}
            />

            <CuratedEscapesSection
              currency={currency}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              onViewSample={(escape) => setSelectedEscape(escape)}
            />

            <HowItWorksSection />

            <PricingSection
              currency={currency}
              onSelectTier={handleSelectPricingTier}
            />
          </>
        )}

        {pageView === 'planner' && (
          <PlannerDashboard
            currency={currency}
            currentTrip={currentTrip}
            savedTrips={savedTrips}
            onTripGenerated={(trip) => {
              const normalizedTrip: GeneratedTrip = UUID_RE.test(trip.id)
                ? trip
                : { ...trip, id: createUuid() };
              setCurrentTrip(normalizedTrip);
              setGeneratedTrips((prev) => [
                normalizedTrip,
                ...prev.filter((t) => t.id !== normalizedTrip.id),
              ]);
              setSavedTrips((prev) => [
                normalizedTrip,
                ...prev.filter((t) => t.id !== normalizedTrip.id),
              ]);
              if (user) {
                void persistTripToSupabase(user.id, normalizedTrip);
              }
              setAdminTrips((prev) => [
                {
                  id: `adm_${normalizedTrip.id}`,
                  userName: user?.fullName || 'Traveler',
                  userEmail: user?.email || 'traveler@example.com',
                  trip: normalizedTrip,
                },
                ...prev,
              ]);
            }}
            onViewItinerary={(trip) => {
              setReturnToAdmin(false);
              navigateTo('itinerary', { trip });
              scrollToTopInstant();
            }}
            onOpenMyTrips={handleOpenMyTrips}
            onOpenCoinStore={handleOpenCoinStore}
            onRequireAuth={() => handleOpenAuth('signup')}
            onRequireVerify={() => {
              navigateTo('confirm-email');
              scrollToTopInstant();
            }}
            onNotify={showToast}
          />
        )}

        {pageView === 'itinerary' && activeItineraryTrip && (
          <ItineraryView
            trip={activeItineraryTrip}
            currency={currency}
            isSaved={savedTrips.some((t) => t.id === activeItineraryTrip.id)}
            onBack={() => {
              navigateTo(returnToAdmin ? 'admin' : 'planner');
              setReturnToAdmin(false);
              scrollToTopInstant();
            }}
            onToggleSave={handleToggleSaveTrip}
            onShare={handleShareTrip}
          />
        )}

        {pageView === 'my-trips' && (
          <MyTripsPage
            trips={savedTrips}
            currency={currency}
            rates={rates}
            onOpenTrip={(trip) => {
              setReturnToAdmin(false);
              navigateTo('itinerary', { trip });
              scrollToTopInstant();
            }}
            onDeleteTrip={handleDeleteTrip}
            onCreateNewTrip={handleOpenPlanner}
          />
        )}

        {pageView === 'coin-store' && (
          <CoinStorePage
            currency={currency}
            rates={rates}
            ratesSource={ratesSource}
            onCurrencyChange={setCurrency}
            onRequireAuth={() => handleOpenAuth('signup')}
            onRequireVerify={() => {
              navigateTo('confirm-email');
              scrollToTopInstant();
            }}
            onNotify={showToast}
          />
        )}

        {pageView === 'profile' && (
          <ProfilePage
            currency={currency}
            onCurrencyChange={setCurrency}
            onOpenCoinStore={handleOpenCoinStore}
            onOpenConfirmEmail={() => {
              navigateTo('confirm-email');
              scrollToTopInstant();
            }}
            onRequireAuth={() => handleOpenAuth('signin')}
            onNotify={showToast}
          />
        )}

        {pageView === 'privacy' && (
          <PrivacyPolicyPage
            onBackHome={() => {
              navigateTo('landing');
              scrollToTopInstant();
            }}
          />
        )}

        {pageView === 'terms' && (
          <TermsOfServicePage
            onBackHome={() => {
              navigateTo('landing');
              scrollToTopInstant();
            }}
          />
        )}

        {pageView === 'contact' && (
          <ContactPage
            onBackHome={() => {
              navigateTo('landing');
              scrollToTopInstant();
            }}
            onNotify={showToast}
          />
        )}
      </main>

      {(pageView === 'landing' ||
        pageView === 'privacy' ||
        pageView === 'terms' ||
        pageView === 'contact') && (
        <Footer
          showDemoAdminToggle={isDemoMode}
          showAdminPortalLink={!isDemoMode && user?.role === 'admin'}
          demoAdminEnabled={demoAdminEnabled}
          onToggleDemoAdmin={handleToggleDemoAdmin}
          onOpenAdmin={handleOpenAdmin}
          onOpenLegal={handleOpenLegal}
        />
      )}

      <MobileBottomNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAuthPreview={handleOpenAccountAction}
      />

      <SampleTripModal
        escape={selectedEscape}
        currency={currency}
        onClose={() => setSelectedEscape(null)}
        onPlanThisTrip={() => {
          setSelectedEscape(null);
          handleOpenPlanner();
        }}
      />

      {/* Subtle Transient Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-2xl sm:rounded-full bg-[#0C1911] text-white px-5 py-3 text-sm font-medium shadow-[0_18px_38px_-12px_rgba(12,25,17,0.38)] animate-modal-rise max-w-[92vw]"
        >
          <CheckCircle2
            className="w-4 h-4 text-[#BDD634] shrink-0"
            aria-hidden="true"
          />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <KinboAppShell />
    </AuthProvider>
  );
}
