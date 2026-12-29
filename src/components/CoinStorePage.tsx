import { useState } from 'react';
import { ArrowRight, Check, Coins, ShieldAlert } from 'lucide-react';
import { TEST_MODE_GATEWAY_MESSAGE, useAuth } from '../context/AuthContext';
import { ExchangeRateMap, formatMoneyWithRates } from '../lib/currencyRates';
import { CurrencyCode } from '../types/travel';
import { CurrencyDropdown } from './CurrencyDropdown';
import { InfoModal, InfoModalContent } from './InfoModal';

interface PresetPack {
  id: string;
  name: string;
  coins: number;
  priceUSD: number;
  discountLabel?: string;
  badge?: string;
  variant: 'starter' | 'explorer' | 'voyager';
  perks: string[];
}

const PRESET_PACKS: PresetPack[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    coins: 50,
    priceUSD: 1.0,
    variant: 'starter',
    perks: [
      'Generate 1 complete AI trip',
      'Instant balance credit',
      'Coins never expire',
    ],
  },
  {
    id: 'explorer',
    name: 'Explorer Pack',
    coins: 500,
    priceUSD: 8.0,
    badge: '★ Most Popular',
    discountLabel: '20% Off',
    variant: 'explorer',
    perks: [
      'Plan ~10 multi-city itineraries',
      'Save & compare custom versions',
      'Ideal for seasonal travelers',
    ],
  },
  {
    id: 'voyager',
    name: 'Voyager Pack',
    coins: 2000,
    priceUSD: 26.0,
    badge: 'Best Value',
    discountLabel: '35% Off',
    variant: 'voyager',
    perks: [
      'Plan ~40 bespoke escapes',
      'Lowest cost per generated trip',
      'Great for families & groups',
    ],
  },
];

function getProgressiveDiscount(coins: number): number {
  if (coins >= 2000) return 35;
  if (coins >= 1000) return 28;
  if (coins >= 500) return 20;
  if (coins >= 200) return 10;
  return 0;
}

const BASE_PRICE_PER_COIN_USD = 0.02; // 50 coins = $1.00

interface CoinStorePageProps {
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  ratesSource: 'live' | 'fallback';
  paymentMode?: 'test' | 'live';
  onCurrencyChange: (code: CurrencyCode) => void;
  onRequireAuth: () => void;
  onRequireVerify: () => void;
  onNotify: (message: string) => void;
}

export function CoinStorePage({
  currency,
  rates,
  ratesSource,
  paymentMode: paymentModeProp,
  onCurrencyChange,
  onRequireAuth,
  onRequireVerify,
  onNotify,
}: CoinStorePageProps) {
  const { user, isDemoMode, paymentMode: authPaymentMode, purchaseCoins } = useAuth();
  const [customCoins, setCustomCoins] = useState(750);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gatewayModal, setGatewayModal] = useState<InfoModalContent | null>(null);

  const effectivePaymentMode = paymentModeProp ?? authPaymentMode;
  const isLiveTestLocked = !isDemoMode && effectivePaymentMode === 'test';

  const customDiscountPct = getProgressiveDiscount(customCoins);
  const customBaseUSD = customCoins * BASE_PRICE_PER_COIN_USD;
  const customFinalUSD = customBaseUSD * (1 - customDiscountPct / 100);
  const customFormattedPrice = formatMoneyWithRates(
    customFinalUSD,
    currency,
    rates
  );
  const sliderPct = ((customCoins - 50) / (5000 - 50)) * 100;

  const executePurchase = (
    coins: number,
    priceUSD: number,
    description: string
  ) => {
    setErrorMsg(null);
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!user.emailVerified) {
      setErrorMsg(
        'Please confirm your email address before purchasing coin packs.'
      );
      onRequireVerify();
      return;
    }

    // Never credit real Supabase balances while running in Test Payment Mode
    if (isLiveTestLocked) {
      setGatewayModal({
        eyebrow: 'Test Payment Mode',
        title: 'Payment Gateway Coming Soon',
        description: TEST_MODE_GATEWAY_MESSAGE,
        note: 'No real money was charged and no coins were added to your account balance.',
      });
      onNotify(TEST_MODE_GATEWAY_MESSAGE);
      return;
    }

    const amountFormatted = formatMoneyWithRates(priceUSD, currency, rates);
    const res = purchaseCoins({
      coins,
      amountUSD: priceUSD,
      amountFormatted,
      currency,
      description,
    });

    if (!res.ok) {
      const msg = res.error || 'Could not complete test purchase.';
      setErrorMsg(msg);
      if (msg === TEST_MODE_GATEWAY_MESSAGE) {
        onNotify(msg);
      }
      return;
    }
    onNotify(
      res.message ||
        `Purchase completed! +${new Intl.NumberFormat('en-US').format(coins)} coins added.`
    );
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-6 pb-28 md:pt-8 md:pb-20">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF6B1] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911]">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Test Payment Mode Active — No real money charged</span>
            </span>
          </div>

          <h1 className="font-display font-extrabold text-[30px] sm:text-[38px] tracking-[-0.03em] text-[#0C1911] leading-tight">
            Coin Store
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[#4B5A50]">
            Top up travel coins anytime. Each generated itinerary uses 50 coins
            — unused coins never expire.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] whitespace-nowrap">
            <Coins className="w-4 h-4 text-[#0C1911]" aria-hidden="true" />
            <span className="tabular-nums">
              Balance: {user ? new Intl.NumberFormat('en-US').format(user.coins) : 0}{' '}
              Coins
            </span>
          </div>

          {/* Synced Global Currency Dropdown (160+ World Currencies) */}
          <div className="flex items-center gap-2">
            <CurrencyDropdown
              value={currency}
              rates={rates}
              onChange={onCurrencyChange}
              align="right"
              variant="compact"
              ariaLabel="Store currency"
            />
            <span className="hidden sm:inline text-[11px] font-medium text-[#4B5A50] whitespace-nowrap">
              {ratesSource === 'live' ? 'Live FX' : 'Fallback FX'}
            </span>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 rounded-[20px] bg-[#FCF6B1] px-5 py-3 text-sm font-medium text-[#0C1911]"
        >
          {errorMsg}
        </div>
      )}

      {/* 3 Preset Package Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {PRESET_PACKS.map((pack) => {
          const isExplorer = pack.variant === 'explorer';
          const isVoyager = pack.variant === 'voyager';
          const cardBg = isExplorer
            ? 'bg-[#DFECDF] ring-2 ring-[#BDD634] shadow-[0_24px_56px_-22px_rgba(12,25,17,0.2)]'
            : isVoyager
            ? 'bg-[#ECEBE0] shadow-[0_16px_36px_-22px_rgba(12,25,17,0.12)]'
            : 'bg-white shadow-[0_16px_36px_-22px_rgba(12,25,17,0.12)]';

          return (
            <div
              key={pack.id}
              className={`flex flex-col justify-between rounded-[32px] p-7 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5 ${cardBg}`}
            >
              <div>
                <div className="min-h-[30px] flex flex-wrap items-center gap-2 mb-4">
                  {pack.badge && (
                    <span
                      className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold whitespace-nowrap ${
                        isExplorer
                          ? 'bg-[#0C1911] text-[#BDD634]'
                          : 'bg-[#FCF6B1] text-[#0C1911]'
                      }`}
                    >
                      {pack.badge}
                    </span>
                  )}
                  {pack.discountLabel && (
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tabular-nums whitespace-nowrap ${
                        isExplorer
                          ? 'bg-[#FCF6B1] text-[#0C1911]'
                          : 'bg-[#DFECDF] text-[#0C1911]'
                      }`}
                    >
                      {pack.discountLabel}
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-2xl text-[#0C1911] tracking-tight">
                  {pack.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#4B5A50] tabular-nums">
                  {new Intl.NumberFormat('en-US').format(pack.coins)} Coins
                </p>

                <div className="mt-5 pb-5 border-b border-[#0C1911]/[0.08]">
                  <span className="font-display font-extrabold text-[38px] tracking-tight text-[#0C1911] tabular-nums">
                    {formatMoneyWithRates(pack.priceUSD, currency, rates)}
                  </span>
                  <span className="ml-1.5 text-xs font-medium text-[#4B5A50]">
                    one-time
                  </span>
                </div>

                <ul className="mt-5 space-y-3">
                  {pack.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-sm text-[#4B5A50]"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          isExplorer ? 'bg-white' : 'bg-[#DFECDF]'
                        } text-[#0C1911]`}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  executePurchase(pack.coins, pack.priceUSD, pack.name)
                }
                className={`mt-8 w-full inline-flex items-center justify-center rounded-full py-3.5 px-6 text-sm font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                  isExplorer
                    ? 'bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)]'
                    : 'bg-[#0C1911] hover:bg-[#1a2f22] text-white'
                }`}
              >
                Buy Now
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Coin Calculator Card */}
      <div className="mt-10 rounded-[32px] bg-white p-6 sm:p-9 shadow-[0_20px_48px_-24px_rgba(12,25,17,0.14)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-[28px] tracking-tight text-[#0C1911]">
                Custom Coin Calculator
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5A50]">
                Slide or type any coin amount between 50 and 5,000 for automatic
                bundle discounts.
              </p>
            </div>

            {/* Numeric Pill Input + Quick Milestones */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-3 rounded-full bg-[#F6F5EC] pl-5 pr-3 py-2">
                <span className="text-xs font-semibold text-[#4B5A50]">
                  Coins
                </span>
                <input
                  type="number"
                  min={50}
                  max={5000}
                  step={50}
                  value={customCoins}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (!Number.isFinite(parsed)) return;
                    setCustomCoins(Math.min(5000, Math.max(50, parsed)));
                  }}
                  onBlur={() => {
                    const snapped = Math.round(customCoins / 50) * 50;
                    setCustomCoins(Math.min(5000, Math.max(50, snapped)));
                  }}
                  className="w-24 rounded-full bg-white px-3.5 py-1.5 text-center font-display font-extrabold text-base text-[#0C1911] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                {[
                  { min: 200, pct: 10 },
                  { min: 500, pct: 20 },
                  { min: 1000, pct: 28 },
                  { min: 2000, pct: 35 },
                ].map((tier) => {
                  const unlocked = customCoins >= tier.min;
                  return (
                    <button
                      key={tier.min}
                      type="button"
                      onClick={() => setCustomCoins(tier.min)}
                      className={`rounded-full px-3 py-1 tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        unlocked
                          ? 'bg-[#DFECDF] text-[#0C1911]'
                          : 'bg-[#ECEBE0] text-[#4B5A50] hover:text-[#0C1911]'
                      }`}
                    >
                      ≥{tier.min.toLocaleString()}: {tier.pct}% off
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Lime Range Slider */}
            <div className="pt-1">
              <input
                type="range"
                min={50}
                max={5000}
                step={50}
                value={customCoins}
                onChange={(e) => setCustomCoins(Number(e.target.value))}
                aria-label="Custom coin quantity"
                className="kinbo-slider w-full cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #BDD634 0%, #BDD634 ${sliderPct}%, #ECEBE0 ${sliderPct}%, #ECEBE0 100%)`,
                }}
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-[#4B5A50] tabular-nums">
                <span>50</span>
                <span>1,000</span>
                <span>2,500</span>
                <span>5,000</span>
              </div>
            </div>
          </div>

          {/* Live Summary Card */}
          <div className="lg:col-span-5 rounded-[26px] bg-[#DFECDF] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4B5A50]">Coins Selected</span>
              <span className="font-display font-bold text-[#0C1911] tabular-nums">
                {new Intl.NumberFormat('en-US').format(customCoins)} Coins
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4B5A50]">Applied Discount</span>
              <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-2.5 py-0.5 text-xs font-bold text-[#0C1911] tabular-nums">
                {customDiscountPct > 0 ? `${customDiscountPct}% Off` : '0%'}
              </span>
            </div>

            <div className="pt-4 border-t border-[#0C1911]/[0.08] flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-[#4B5A50]">
                Final Price
              </span>
              <span className="font-display font-extrabold text-[34px] tracking-tight text-[#0C1911] tabular-nums leading-none">
                {customFormattedPrice}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                executePurchase(
                  customCoins,
                  customFinalUSD,
                  `Custom Pack (${customCoins} Coins)`
                )
              }
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] active:scale-[0.98] text-[#0C1911] font-semibold text-sm sm:text-[15px] py-3.5 px-6 shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)] transition-all cursor-pointer"
            >
              <span>{isLiveTestLocked ? 'Buy Now' : 'Complete Test Purchase'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <InfoModal content={gatewayModal} onClose={() => setGatewayModal(null)} />
    </section>
  );
}
