import { ArrowRight, Calendar, Compass, Plane } from 'lucide-react';
import { formatCurrency } from '../data/travelData';
import { CurrencyCode } from '../types/travel';

interface HeroSectionProps {
  currency: CurrencyCode;
  onStartPlanning: () => void;
  onSeeSampleTrip: () => void;
}

/**
 * Refined dot-matrix world silhouette focused on Eurasia, Africa, and flanking edges
 * so India -> Germany sits cleanly near the visual center without visual clutter.
 */
const WORLD_DOT_ROWS: string[] = [
  '............###......#########..####.........',
  '...........#####...##################........',
  '....###...######..######################.....',
  '...#####...#####.########################....',
  '...#####...####..#########################...',
  '....####...###...###.#####################...',
  '.....###..........##..###################....',
  '......##...........##..##################....',
  '...................####..#######.#######.....',
  '...................######.######..#####......',
  '...................######..####...###.#......',
  '....................#####...##....#...##.....',
  '.....................####............###.....',
  '.....................###..............##.....',
  '......................##.....................',
];

const WORLD_DOTS: { x: number; y: number }[] = [];
WORLD_DOT_ROWS.forEach((row, r) => {
  for (let c = 0; c < row.length; c++) {
    if (row[c] === '#') {
      WORLD_DOTS.push({ x: 18 + c * 9.8, y: 18 + r * 11.2 });
    }
  }
});

// Approximate coordinates on the 480x200 atlas SVG for Germany (Munich) and India (Delhi)
const INDIA_PT = { x: 318, y: 108 };
const GERMANY_PT = { x: 222, y: 56 };

export function HeroSection({
  currency,
  onStartPlanning,
  onSeeSampleTrip,
}: HeroSectionProps) {
  const sampleEstimate = formatCurrency(1850, currency, { roundWhole: true });

  return (
    <section
      id="home"
      className="relative w-full max-w-7xl mx-auto px-4 md:px-6 pt-8 pb-16 md:pt-14 md:pb-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Copy & CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FCF6B1] px-4 py-1.5 text-xs sm:text-[13px] font-semibold text-[#0C1911] shadow-[0_6px_18px_-10px_rgba(12,25,17,0.14)] mb-6">
            <Compass className="w-3.5 h-3.5 text-[#0C1911]" aria-hidden="true" />
            <span>150 Free Coins on Signup</span>
          </div>

          <h1
            className="font-display font-extrabold tracking-[-0.03em] text-[#0C1911] leading-[1.06] text-balance"
            style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)' }}
          >
            Plan Your Dream Trip Anywhere with AI
          </h1>

          <p className="mt-5 text-base sm:text-[17px] leading-[1.65] text-[#4B5A50] max-w-[48ch]">
            Enter your route, dates, and budget to receive a calm, day-by-day
            itinerary crafted around boutique stays, scenic transit, and local
            gems.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onStartPlanning}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] active:scale-[0.98] text-[#0C1911] font-semibold text-[15px] px-7 py-3.5 shadow-[0_14px_30px_-14px_rgba(12,25,17,0.22)] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30"
            >
              <span>Start Planning — It&apos;s Free</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onSeeSampleTrip}
              className="inline-flex items-center justify-center rounded-full bg-white hover:bg-[#ECEBE0] active:scale-[0.98] text-[#0C1911] font-medium text-[15px] px-6 py-3.5 shadow-[0_10px_24px_-12px_rgba(12,25,17,0.12)] transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25"
            >
              See Sample Trip
            </button>
          </div>
        </div>

        {/* Right Floating Route Preview Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-[540px] rounded-[32px] bg-white p-5 sm:p-6 shadow-[0_26px_60px_-24px_rgba(12,25,17,0.14),0_8px_20px_-10px_rgba(12,25,17,0.05)] animate-float-gentle">
            {/* Card Header Row */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-medium text-[#4B5A50]">
                  Curated Route Preview
                </p>
                <div className="mt-1 flex items-center gap-2.5">
                  <span className="font-display font-bold text-xl sm:text-2xl text-[#0C1911] tracking-tight">
                    India
                  </span>
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#DFECDF] text-[#0C1911]"
                    aria-hidden="true"
                  >
                    <Plane className="w-4 h-4 -rotate-12" strokeWidth={2} />
                  </span>
                  <span className="font-display font-bold text-xl sm:text-2xl text-[#0C1911] tracking-tight">
                    Germany
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center rounded-full bg-[#DFECDF] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] tabular-nums whitespace-nowrap shrink-0">
                7 Days
              </span>
            </div>

            {/* Subtle Dotted World Map Silhouette */}
            <div className="relative rounded-[24px] bg-[#DFECDF]/65 overflow-hidden px-3 pt-3 pb-2">
              <svg
                viewBox="0 0 480 190"
                className="w-full h-auto block"
                role="img"
                aria-label="Flight route map preview from India to Germany"
              >
                {/* Dotted World Map */}
                <g fill="#0C1911" fillOpacity="0.16">
                  {WORLD_DOTS.map((dot, idx) => (
                    <circle key={idx} cx={dot.x} cy={dot.y} r="2.1" />
                  ))}
                </g>

                {/* Soft Halo under endpoints */}
                <circle cx={INDIA_PT.x} cy={INDIA_PT.y} r="10" fill="#BDD634" fillOpacity="0.45" />
                <circle cx={GERMANY_PT.x} cy={GERMANY_PT.y} r="11" fill="#BDD634" fillOpacity="0.5" />

                {/* Curved Route Path */}
                <path
                  d={`M ${INDIA_PT.x} ${INDIA_PT.y} Q 282 40 ${GERMANY_PT.x} ${GERMANY_PT.y}`}
                  fill="none"
                  stroke="#0C1911"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  className="animate-route-dash"
                />

                {/* Origin & Destination Points */}
                <circle cx={INDIA_PT.x} cy={INDIA_PT.y} r="4.5" fill="#0C1911" />
                <circle cx={GERMANY_PT.x} cy={GERMANY_PT.y} r="5" fill="#0C1911" />
                <circle cx={GERMANY_PT.x} cy={GERMANY_PT.y} r="2" fill="#BDD634" />

                {/* Labels */}
                <g className="font-body" fontSize="11" fontWeight="600" fill="#0C1911">
                  <rect
                    x={INDIA_PT.x - 24}
                    y={INDIA_PT.y + 12}
                    width="48"
                    height="20"
                    rx="10"
                    fill="#FFFFFF"
                  />
                  <text x={INDIA_PT.x} y={INDIA_PT.y + 25.5} textAnchor="middle">
                    DEL
                  </text>

                  <rect
                    x={GERMANY_PT.x - 24}
                    y={GERMANY_PT.y - 30}
                    width="48"
                    height="20"
                    rx="10"
                    fill="#0C1911"
                  />
                  <text x={GERMANY_PT.x} y={GERMANY_PT.y - 16.5} textAnchor="middle" fill="#FFFFFF">
                    MUC
                  </text>
                </g>

                {/* Subtle Plane Glyph at Apex */}
                <g transform="translate(274, 59) rotate(-148)">
                  <circle cx="0" cy="0" r="10" fill="#BDD634" />
                  <path
                    d="M-4.5 0.5 L4.5 -3 L1.5 4.5 L0 1 L-4.5 0.5Z"
                    fill="#0C1911"
                  />
                </g>
              </svg>
            </div>

            {/* Quiet Itinerary Summary Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-[20px] bg-[#ECEBE0]/75 px-3.5 py-3">
                <p className="text-[11px] font-medium text-[#4B5A50]">Stops</p>
                <p className="mt-0.5 font-display font-bold text-sm sm:text-[15px] text-[#0C1911] truncate">
                  Munich · Alps
                </p>
              </div>
              <div className="rounded-[20px] bg-[#ECEBE0]/75 px-3.5 py-3">
                <p className="text-[11px] font-medium text-[#4B5A50]">Est. Budget</p>
                <p className="mt-0.5 font-display font-bold text-sm sm:text-[15px] text-[#0C1911] tabular-nums truncate">
                  {sampleEstimate}
                </p>
              </div>
              <div className="rounded-[20px] bg-[#ECEBE0]/75 px-3.5 py-3">
                <p className="text-[11px] font-medium text-[#4B5A50]">Best Window</p>
                <p className="mt-0.5 font-display font-bold text-sm sm:text-[15px] text-[#0C1911] truncate">
                  May – Oct
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#4B5A50]">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Balanced 3-city rail &amp; castle route</span>
              </span>
              <button
                type="button"
                onClick={onSeeSampleTrip}
                className="text-xs font-semibold text-[#0C1911] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Open preview
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
