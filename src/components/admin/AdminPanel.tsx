import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  CreditCard,
  LayoutDashboard,
  Map,
  Search,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ExchangeRateMap, formatMoneyWithRates } from '../../lib/currencyRates';
import {
  AdminPaymentRecord,
  AdminSectionId,
  AdminTripRecord,
  AdminUserRecord,
  PlatformSettings,
} from '../../types/admin';
import { GeneratedTrip } from '../../types/planner';
import { CurrencyCode } from '../../types/travel';
import { KinboLogo } from '../KinboLogo';
import { AdminPaymentsSection } from './AdminPaymentsSection';
import { AdminSettingsSection } from './AdminSettingsSection';
import { AdminTripsSection } from './AdminTripsSection';
import { AdminUsersSection } from './AdminUsersSection';

interface AdminPanelProps {
  demoAdminEnabled: boolean;
  users: AdminUserRecord[];
  payments: AdminPaymentRecord[];
  trips: AdminTripRecord[];
  settings: PlatformSettings;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onCurrencyChange: (code: CurrencyCode) => void;
  onUpdateUserCoinsAndRole: (
    userId: string,
    nextCoins: number,
    nextRole: 'user' | 'admin'
  ) => void;
  onToggleBan: (userId: string) => void;
  onPreviewTrip: (trip: GeneratedTrip) => void;
  onDeleteTrip: (id: string) => void;
  onSettingsChange: (next: PlatformSettings) => void;
  onSaveSettings: () => void;
  onBackToWebsite: () => void;
  onNotify: (msg: string) => void;
}

const SIDEBAR_ITEMS: {
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'trips', label: 'Trips Generated', icon: Map },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPanel({
  demoAdminEnabled,
  users,
  payments,
  trips,
  settings,
  currency,
  rates,
  onCurrencyChange,
  onUpdateUserCoinsAndRole,
  onToggleBan,
  onPreviewTrip,
  onDeleteTrip,
  onSettingsChange,
  onSaveSettings,
  onBackToWebsite,
  onNotify,
}: AdminPanelProps) {
  const { user, isDemoMode } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [quickSearch, setQuickSearch] = useState('');

  // Strict access check: Live Supabase mode requires role === 'admin'
  const isAuthorized = isDemoMode
    ? demoAdminEnabled || user?.role === 'admin'
    : user?.role === 'admin';

  const stats = useMemo(() => {
    const completed = payments.filter((p) => p.status === 'completed');
    const totalCoinsSold = completed.reduce((acc, p) => acc + p.coins, 0);
    const totalRevenueUSD = completed.reduce((acc, p) => acc + p.amountUSD, 0);
    return {
      totalUsers: users.length,
      totalCoinsSold,
      totalRevenueUSD,
      totalTrips: trips.length,
    };
  }, [users, payments, trips]);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F6F5EC] text-[#0C1911] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[32px] bg-white p-8 text-center shadow-[0_24px_60px_-24px_rgba(12,25,17,0.18)]">
          <div className="mx-auto h-16 w-16 rounded-full bg-[#FCF6B1] flex items-center justify-center mb-5">
            <ShieldAlert className="w-8 h-8 text-[#0C1911]" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#0C1911]">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-[#4B5A50] leading-relaxed">
            This dashboard is restricted strictly to accounts with{' '}
            <code className="font-semibold text-[#0C1911]">role = &apos;admin&apos;</code>.
          </p>
          <button
            type="button"
            onClick={onBackToWebsite}
            className="mt-6 w-full rounded-full bg-[#0C1911] hover:bg-[#1a2f22] text-white text-sm font-semibold py-3 cursor-pointer transition-colors"
          >
            Back to Website
          </button>
        </div>
      </div>
    );
  }

  const q = quickSearch.trim().toLowerCase();
  const recentUsers = users
    .filter(
      (u) =>
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const recentPayments = payments
    .filter(
      (p) =>
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.userName.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const kpiCards = [
    {
      label: 'Total Users',
      value: new Intl.NumberFormat('en-US').format(stats.totalUsers),
      surface: 'bg-white',
    },
    {
      label: 'Total Coins Sold',
      value: new Intl.NumberFormat('en-US').format(stats.totalCoinsSold),
      surface: 'bg-[#DFECDF]',
    },
    {
      label: 'Total Revenue (Test)',
      value: formatMoneyWithRates(stats.totalRevenueUSD, currency, rates),
      surface: 'bg-[#FCF6B1]',
    },
    {
      label: 'Total Trips Generated',
      value: new Intl.NumberFormat('en-US').format(stats.totalTrips),
      surface: 'bg-[#ECEBE0]',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5EC] text-[#0C1911]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 md:py-7 flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Desktop Slim Floating Left Sidebar */}
        <aside className="hidden lg:flex lg:w-60 shrink-0 sticky top-6 flex-col rounded-[32px] bg-white p-4 shadow-[0_18px_42px_-22px_rgba(12,25,17,0.14)] space-y-5">
          <div className="px-2 pt-1">
            <KinboLogo size="sm" />
            <span className="mt-2.5 inline-flex items-center rounded-full bg-[#FCF6B1] px-3 py-0.5 text-[11px] font-bold text-[#0C1911]">
              {isDemoMode ? 'Demo Admin' : 'Admin Portal'}
            </span>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0C1911] text-white'
                      : 'text-[#4B5A50] hover:bg-[#DFECDF]/65 hover:text-[#0C1911]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#0C1911]/[0.07]">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="w-full flex items-center gap-2 rounded-full bg-[#ECEBE0] hover:bg-[#DFECDF] px-4 py-2.5 text-sm font-semibold text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Website</span>
            </button>
          </div>
        </aside>

        {/* Mobile Header + Scrollable Pill Tabs */}
        <div className="lg:hidden w-full space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <KinboLogo size="sm" />
              <span className="rounded-full bg-[#FCF6B1] px-2.5 py-0.5 text-[10px] font-bold text-[#0C1911] whitespace-nowrap">
                {isDemoMode ? 'Demo Admin' : 'Admin'}
              </span>
            </div>
            <button
              type="button"
              onClick={onBackToWebsite}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#0C1911] shadow-[0_6px_16px_-10px_rgba(12,25,17,0.14)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Website</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {kpiCards.map((k) => (
              <div key={k.label} className={`rounded-[22px] ${k.surface} p-4`}>
                <p className="text-[11px] font-medium text-[#4B5A50]">
                  {k.label}
                </p>
                <p className="mt-1 font-display font-extrabold text-xl text-[#0C1911] tabular-nums">
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto pb-1 -mx-4 px-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white p-1.5 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] min-w-max">
              {SIDEBAR_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0C1911] text-white'
                        : 'text-[#4B5A50]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 w-full space-y-6 pb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#4B5A50]">
                Kinbo Travel Console
              </p>
              <h1 className="font-display font-extrabold text-[28px] sm:text-[34px] tracking-[-0.03em] text-[#0C1911] leading-tight">
                {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
              </h1>
            </div>

            {activeSection === 'overview' && (
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Quick search users or PAY-ID..."
                  className="w-full rounded-full bg-white pl-11 pr-4 py-2.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>
            )}
          </div>

          {/* SECTION 1: OVERVIEW */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="hidden lg:grid grid-cols-4 gap-4">
                {kpiCards.map((k) => (
                  <div
                    key={k.label}
                    className={`rounded-[26px] ${k.surface} p-6 shadow-[0_14px_34px_-22px_rgba(12,25,17,0.12)]`}
                  >
                    <p className="text-xs font-semibold text-[#4B5A50]">
                      {k.label}
                    </p>
                    <p className="mt-2 font-display font-extrabold text-[30px] text-[#0C1911] tabular-nums leading-none">
                      {k.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Recent Users Snapshot */}
                <div className="rounded-[30px] bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)]">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display font-bold text-lg text-[#0C1911]">
                      Recent Users
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('users')}
                      className="text-xs font-semibold text-[#4B5A50] hover:text-[#0C1911] cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-3">
                    {recentUsers.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between gap-3 rounded-[20px] bg-[#F6F5EC] px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-9 w-9 rounded-full bg-[#DFECDF] font-display font-bold text-xs text-[#0C1911] inline-flex items-center justify-center shrink-0">
                            {u.fullName.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0C1911] truncate">
                              {u.fullName}
                            </p>
                            <p className="text-xs text-[#4B5A50] truncate">
                              {u.country} · {u.email}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#0C1911] tabular-nums shrink-0">
                          <Coins className="w-3 h-3" />
                          {u.coins}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Payments Snapshot */}
                <div className="rounded-[30px] bg-white p-6 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)]">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display font-bold text-lg text-[#0C1911]">
                      Recent Payments
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection('payments')}
                      className="text-xs font-semibold text-[#4B5A50] hover:text-[#0C1911] cursor-pointer"
                    >
                      View all
                    </button>
                  </div>

                  <div className="space-y-3">
                    {recentPayments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-[20px] bg-[#F6F5EC] px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-display font-bold text-[#0C1911] tabular-nums">
                            {p.id}{' '}
                            <span className="font-body font-medium text-xs text-[#4B5A50]">
                              · {p.userName}
                            </span>
                          </p>
                          <p className="text-xs text-[#4B5A50] truncate">
                            {p.description} · +{p.coins} coins
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-display font-extrabold text-[#0C1911] tabular-nums">
                            {formatMoneyWithRates(p.amountUSD, currency, rates)}
                          </p>
                          <p className="text-[11px] font-semibold text-[#4B5A50] capitalize">
                            {p.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: USERS */}
          {activeSection === 'users' && (
            <AdminUsersSection
              users={users}
              onUpdateUserCoinsAndRole={onUpdateUserCoinsAndRole}
              onToggleBan={onToggleBan}
            />
          )}

          {/* SECTION 3: PAYMENTS */}
          {activeSection === 'payments' && (
            <AdminPaymentsSection
              payments={payments}
              currency={currency}
              rates={rates}
              onCurrencyChange={onCurrencyChange}
              onNotify={onNotify}
            />
          )}

          {/* SECTION 4: TRIPS GENERATED */}
          {activeSection === 'trips' && (
            <AdminTripsSection
              trips={trips}
              currency={currency}
              rates={rates}
              onPreviewTrip={onPreviewTrip}
              onDeleteTrip={onDeleteTrip}
            />
          )}

          {/* SECTION 5: PLATFORM SETTINGS */}
          {activeSection === 'settings' && (
            <AdminSettingsSection
              settings={settings}
              onChange={onSettingsChange}
              onSave={onSaveSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
