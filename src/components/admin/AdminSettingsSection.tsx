import { useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { PlatformSettings } from '../../types/admin';
import { CurrencyDropdown } from '../CurrencyDropdown';

type SettingsTab = 'general' | 'pricing' | 'gateway' | 'auth' | 'api';

const TAB_LABELS: { id: SettingsTab; label: string }[] = [
  { id: 'general', label: 'General & Coins' },
  { id: 'pricing', label: 'Pricing & Discounts' },
  { id: 'gateway', label: 'Payment Gateway' },
  { id: 'auth', label: 'Auth & Admins' },
  { id: 'api', label: 'API & Security' },
];

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="rounded-[22px] bg-[#F6F5EC] p-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-bold text-[#0C1911]">{title}</p>
        <p className="text-xs text-[#4B5A50] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-[#0C1911]' : 'bg-[#DDDCD0]'
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full transition-transform duration-200 ${
            checked
              ? 'translate-x-6 bg-[#BDD634]'
              : 'translate-x-1 bg-white'
          }`}
        />
      </button>
    </div>
  );
}

interface AdminSettingsSectionProps {
  settings: PlatformSettings;
  onChange: (next: PlatformSettings) => void;
  onSave: () => void;
}

export function AdminSettingsSection({
  settings,
  onChange,
  onSave,
}: AdminSettingsSectionProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const update = <K extends keyof PlatformSettings>(
    key: K,
    value: PlatformSettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const hasGeminiEnv = Boolean(import.meta.env.VITE_GEMINI_CONFIGURED);

  return (
    <div className="space-y-6">
      {/* Inner Pill Tabs */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Platform settings sections"
          className="inline-flex items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_10px_28px_-14px_rgba(12,25,17,0.14)] min-w-max"
        >
          {TAB_LABELS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0C1911] text-white'
                    : 'text-[#4B5A50] hover:text-[#0C1911] hover:bg-[#F6F5EC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Panel Content */}
      <div className="rounded-[32px] bg-white p-6 sm:p-8 shadow-[0_16px_42px_-24px_rgba(12,25,17,0.14)] space-y-5">
        {activeTab === 'general' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                Site Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => update('siteName', e.target.value)}
                className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                Default Origin
              </label>
              <input
                type="text"
                value={settings.defaultOrigin}
                onChange={(e) => update('defaultOrigin', e.target.value)}
                className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                Default Currency
              </label>
              <CurrencyDropdown
                value={settings.defaultCurrency}
                onChange={(code) => update('defaultCurrency', code)}
                align="left"
                variant="field"
                ariaLabel="Default currency"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                Signup Bonus (Coins)
              </label>
              <input
                type="number"
                min={0}
                value={settings.signupBonusCoins}
                onChange={(e) =>
                  update('signupBonusCoins', Math.max(0, Number(e.target.value)))
                }
                className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                Trip Generation Cost (Coins)
              </label>
              <input
                type="number"
                min={0}
                value={settings.tripCostCoins}
                onChange={(e) =>
                  update('tripCostCoins', Math.max(0, Number(e.target.value)))
                }
                className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                  Starter Pack (50 Coins) — USD
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={settings.starterPriceUSD}
                  onChange={(e) =>
                    update('starterPriceUSD', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                  Explorer Pack (500 Coins) — USD
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  value={settings.explorerPriceUSD}
                  onChange={(e) =>
                    update('explorerPriceUSD', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                  Voyager Pack (2,000 Coins) — USD
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  value={settings.voyagerPriceUSD}
                  onChange={(e) =>
                    update('voyagerPriceUSD', Math.max(0, Number(e.target.value)))
                  }
                  className="w-full rounded-full bg-[#F6F5EC] px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>
            </div>

            <ToggleRow
              title="Enable Custom Coin Slider"
              description="Allow travelers to purchase between 50 and 5,000 coins with progressive automatic discounts (10%, 20%, 28%, 35%)."
              checked={settings.customSliderEnabled}
              onChange={(val) => update('customSliderEnabled', val)}
            />
          </div>
        )}

        {activeTab === 'gateway' && (
          <div className="space-y-4">
            <div className="rounded-[22px] bg-[#FCF6B1] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#0C1911]">
                  Payment Mode: {settings.paymentMode === 'test' ? 'Test Mode' : 'Live Mode'}
                </p>
                <p className="text-xs text-[#0C1911]/75">
                  Switch between sandbox testing and future live checkout.
                </p>
              </div>
              <div className="inline-flex rounded-full bg-white p-1 gap-1">
                {(['test', 'live'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => update('paymentMode', m)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                      settings.paymentMode === m
                        ? 'bg-[#0C1911] text-white'
                        : 'text-[#4B5A50]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-[24px] bg-[#F6F5EC] p-4 space-y-3">
                <ToggleRow
                  title="Stripe"
                  description="Global cards & Apple Pay"
                  checked={settings.stripeEnabled}
                  onChange={(v) => update('stripeEnabled', v)}
                />
                <input
                  type="text"
                  value={settings.stripePublicPlaceholder}
                  onChange={(e) =>
                    update('stripePublicPlaceholder', e.target.value)
                  }
                  placeholder="pk_test_... (placeholder only)"
                  className="w-full rounded-full bg-white px-4 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/65 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>

              <div className="rounded-[24px] bg-[#F6F5EC] p-4 space-y-3">
                <ToggleRow
                  title="SSLCommerz"
                  description="Bangladesh local cards & MFS"
                  checked={settings.sslcommerzEnabled}
                  onChange={(v) => update('sslcommerzEnabled', v)}
                />
                <input
                  type="text"
                  value={settings.sslcommerzStorePlaceholder}
                  onChange={(e) =>
                    update('sslcommerzStorePlaceholder', e.target.value)
                  }
                  placeholder="Store ID (placeholder only)"
                  className="w-full rounded-full bg-white px-4 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/65 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>

              <div className="rounded-[24px] bg-[#F6F5EC] p-4 space-y-3">
                <ToggleRow
                  title="Razorpay"
                  description="India UPI & international cards"
                  checked={settings.razorpayEnabled}
                  onChange={(v) => update('razorpayEnabled', v)}
                />
                <input
                  type="text"
                  value={settings.razorpayKeyPlaceholder}
                  onChange={(e) =>
                    update('razorpayKeyPlaceholder', e.target.value)
                  }
                  placeholder="rzp_test_... (placeholder only)"
                  className="w-full rounded-full bg-white px-4 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/65 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>
            </div>
            <p className="text-xs text-[#4B5A50] px-1">
              Keep private gateway secret keys strictly in server environment
              variables — never paste live secret keys into browser settings.
            </p>
          </div>
        )}

        {activeTab === 'auth' && (
          <div className="space-y-4">
            <ToggleRow
              title="Google Sign-In"
              description="Show the Continue with Google option on Sign-Up and Sign-In pages."
              checked={settings.googleAuthEnabled}
              onChange={(v) => update('googleAuthEnabled', v)}
            />
            <ToggleRow
              title="Apple Sign-In"
              description="Toggle visibility when Apple OAuth credentials are configured."
              checked={settings.appleAuthEnabled}
              onChange={(v) => update('appleAuthEnabled', v)}
            />
            <ToggleRow
              title="Require Email Verification"
              description="Hold coin spending and trip generation until email confirmation succeeds."
              checked={settings.requireEmailVerification}
              onChange={(v) => update('requireEmailVerification', v)}
            />

            <div className="rounded-[24px] bg-[#DFECDF]/80 p-5 space-y-2">
              <label
                htmlFor="primary-admin-identifier"
                className="block text-sm font-bold text-[#0C1911]"
              >
                Primary Admin Email / UID
              </label>
              <input
                id="primary-admin-identifier"
                type="text"
                value={settings.primaryAdminIdentifier}
                onChange={(e) =>
                  update('primaryAdminIdentifier', e.target.value)
                }
                placeholder="Leave blank or enter email / Supabase UID"
                className="w-full rounded-full bg-white px-5 py-3 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/65 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
              <p className="text-xs text-[#4B5A50] px-1">
                In live Supabase mode, grant real admin privileges using the SQL
                snippet at the bottom of <code className="font-semibold">supabase_schema.sql</code>.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-4">
            <ToggleRow
              title="Maintenance Mode"
              description="Pause new trip generations temporarily while keeping saved itineraries readable."
              checked={settings.maintenanceMode}
              onChange={(v) => update('maintenanceMode', v)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {[
                {
                  name: 'Supabase Auth',
                  status: isSupabaseConfigured ? 'Connected' : 'Demo Fallback',
                  ok: isSupabaseConfigured,
                },
                {
                  name: 'Leaflet + OSM',
                  status: 'Active',
                  ok: true,
                },
                {
                  name: 'Frankfurter FX',
                  status: 'Live / Fallback',
                  ok: true,
                },
                {
                  name: 'AI Planner Engine',
                  status: hasGeminiEnv ? 'Configured' : 'Demo Generator',
                  ok: hasGeminiEnv,
                },
              ].map((api) => (
                <div
                  key={api.name}
                  className="rounded-[22px] bg-[#F6F5EC] p-4 space-y-2"
                >
                  <p className="text-xs font-semibold text-[#4B5A50]">
                    {api.name}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      api.ok
                        ? 'bg-[#DFECDF] text-[#0C1911]'
                        : 'bg-[#FCF6B1] text-[#0C1911]'
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    <span>{api.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#0C1911]/[0.07] flex justify-end">
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] px-7 py-3 text-sm font-semibold text-[#0C1911] shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)] transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Save Platform Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
