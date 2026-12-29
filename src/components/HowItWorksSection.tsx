import { Bookmark, Compass, Route } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/travelData';
import { HowItWorksStep } from '../types/travel';

function StepIcon({ icon }: { icon: HowItWorksStep['icon'] }) {
  if (icon === 'compass') {
    return <Compass className="w-5 h-5 text-[#0C1911]" strokeWidth={1.9} />;
  }
  if (icon === 'sparkles') {
    return <Route className="w-5 h-5 text-[#0C1911]" strokeWidth={1.9} />;
  }
  return <Bookmark className="w-5 h-5 text-[#0C1911]" strokeWidth={1.9} />;
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="w-full max-w-7xl mx-auto px-4 md:px-6 py-14 md:py-20 scroll-mt-24"
    >
      <div className="max-w-xl mb-10">
        <h2 className="font-display font-extrabold text-3xl sm:text-[36px] tracking-[-0.025em] text-[#0C1911] leading-tight text-balance">
          How It Works
        </h2>
        <p className="mt-2.5 text-[15px] sm:text-base text-[#4B5A50]">
          From an open map to a thoughtful, realistic itinerary in three quiet
          steps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {HOW_IT_WORKS_STEPS.map((step) => (
          <div
            key={step.stepNumber}
            className="flex flex-col justify-between rounded-[30px] bg-[#ECEBE0] p-7 sm:p-8 shadow-[0_14px_34px_-22px_rgba(12,25,17,0.1)] hover:-translate-y-0.5 transition-transform duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_-10px_rgba(12,25,17,0.12)]">
                  <StepIcon icon={step.icon} />
                </span>
                <span className="font-display font-bold text-sm text-[#4B5A50] tabular-nums">
                  0{step.stepNumber}
                </span>
              </div>

              <h3 className="font-display font-bold text-[21px] text-[#0C1911] tracking-tight leading-snug">
                {step.stepNumber}. {step.title}
              </h3>

              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5A50]">
                {step.description}
              </p>
            </div>

            <p className="mt-7 pt-4 border-t border-[#0C1911]/[0.07] text-xs font-medium text-[#4B5A50]">
              {step.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
