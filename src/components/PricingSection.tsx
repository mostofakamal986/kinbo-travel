import { Check, Coins } from 'lucide-react';
import { COIN_PRICING_TIERS, formatCurrency } from '../data/travelData';
import { CoinPricingTier, CurrencyCode } from '../types/travel';

interface PricingSectionProps {
  currency: CurrencyCode;
  onSelectTier: (tier: CoinPricingTier) => void;
}

export function PricingSection({ currency, onSelectTier }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="w-full max-w-7xl mx-auto px-4 md:px-6 py-14 md:py-22 scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
        <div className="max-w-xl">
          <h2 className="font-display font-extrabold text-3xl sm:text-[36px] tracking-[-0.025em] text-[#0C1911] leading-tight text-balance">
            Simple Coin Pricing
          </h2>
          <p className="mt-2.5 text-[15px] sm:text-base text-[#4B5A50]">
            Start with 150 free coins on signup. Top up only when you plan your
            next journey — no subscriptions required.
          </p>
        </div>

        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5A50] whitespace-nowrap shrink-0">
          <Coins className="w-4 h-4 text-[#0C1911]" aria-hidden="true" />
          <span>Coins never expire</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
        {COIN_PRICING_TIERS.map((tier) => {
          const isHighlighted = Boolean(tier.highlighted);
          const formattedCoins = new Intl.NumberFormat('en-US').format(tier.coins);
          const formattedPrice = tier.isFree
            ? formatCurrency(0, currency)
            : formatCurrency(tier.priceUSD, currency);

          return (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-[30px] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-0.5 ${
                isHighlighted
                  ? 'bg-white ring-2 ring-[#BDD634] shadow-[0_24px_54px_-22px_rgba(12,25,17,0.18)]'
                  : 'bg-[#FFFFFF] shadow-[0_14px_34px_-20px_rgba(12,25,17,0.12)]'
              }`}
            >
              <div>
                {/* Top Badge Row (consistent height across cards for alignment) */}
                <div className="min-h-[28px] flex flex-wrap items-center gap-2 mb-4">
                  {tier.badge && (
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                        tier.badgeVariant === 'dark'
                          ? 'bg-[#0C1911] text-white'
                          : 'bg-[#FCF6B1] text-[#0C1911]'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                  {tier.discountLabel && (
                    <span className="inline-flex items-center rounded-full bg-[#DFECDF] text-[#0C1911] px-2.5 py-1 text-xs font-semibold tabular-nums whitespace-nowrap">
                      {tier.discountLabel}
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-xl text-[#0C1911] tracking-tight">
                  {tier.name}
                </h3>

                <p className="mt-1.5 text-sm font-medium text-[#4B5A50] tabular-nums">
                  {tier.isFree
                    ? `${formattedCoins} Free Coins`
                    : `${formattedCoins} Coins`}
                </p>

                <div className="mt-4 pb-5 border-b border-[#0C1911]/[0.07]">
                  <span className="font-display font-extrabold text-[32px] tracking-tight text-[#0C1911] tabular-nums">
                    {tier.isFree ? 'Free' : formattedPrice}
                  </span>
                  {!tier.isFree && (
                    <span className="ml-1.5 text-xs font-medium text-[#4B5A50]">
                      one-time
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-3">
                  {tier.perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-start gap-2.5 text-sm text-[#4B5A50]"
                    >
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#DFECDF] text-[#0C1911]">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectTier(tier)}
                className={`mt-7 w-full inline-flex items-center justify-center rounded-full py-3 px-5 text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30 ${
                  isHighlighted
                    ? 'bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] shadow-[0_10px_24px_-12px_rgba(12,25,17,0.2)]'
                    : tier.isFree
                    ? 'bg-[#0C1911] hover:bg-[#1a2f22] text-white'
                    : 'bg-[#ECEBE0] hover:bg-[#DFECDF] text-[#0C1911]'
                }`}
              >
                {tier.ctaLabel}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
