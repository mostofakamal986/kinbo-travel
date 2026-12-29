import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  buildFullCurrencyList,
  getCurrencyMeta,
  POPULAR_CURRENCY_CODES,
} from '../data/currencies';
import { getActiveExchangeRates } from '../lib/currencyRates';
import { CurrencyCode } from '../types/travel';

interface CurrencyDropdownProps {
  value: CurrencyCode;
  rates?: Record<string, number>;
  onChange: (code: CurrencyCode) => void;
  align?: 'left' | 'right';
  variant?: 'pill' | 'field' | 'compact';
  ariaLabel?: string;
}

export function CurrencyDropdown({
  value,
  rates,
  onChange,
  align = 'right',
  variant = 'pill',
  ariaLabel = 'Select currency',
}: CurrencyDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected = getCurrencyMeta(value);

  const allCurrencies = useMemo(
    () => buildFullCurrencyList(rates ?? getActiveExchangeRates()),
    [rates]
  );

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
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
      window.setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setSearch('');
    }
  }, [open]);

  const { popular, others, filteredCount } = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      const popSet = new Set(POPULAR_CURRENCY_CODES);
      const popList = POPULAR_CURRENCY_CODES.map((code) =>
        allCurrencies.find((c) => c.code === code)
      ).filter(Boolean) as typeof allCurrencies;
      const rest = allCurrencies
        .filter((c) => !popSet.has(c.code))
        .sort((a, b) => a.code.localeCompare(b.code));
      return {
        popular: popList,
        others: rest,
        filteredCount: allCurrencies.length,
      };
    }

    const matches = allCurrencies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q) ||
        c.keywords.includes(q)
    );
    return {
      popular: [],
      others: matches,
      filteredCount: matches.length,
    };
  }, [allCurrencies, search]);

  const triggerClass =
    variant === 'field'
      ? 'w-full flex items-center justify-between gap-2 rounded-full bg-[#F6F5EC] px-4 py-3 text-sm font-medium text-[#0C1911] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634] transition-colors cursor-pointer'
      : variant === 'compact'
      ? 'inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] hover:bg-[#ECEBE0]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634]'
      : 'inline-flex items-center gap-1 sm:gap-1.5 bg-white text-[#0C1911] text-xs sm:text-sm font-medium rounded-full px-2.5 sm:px-3.5 py-2 sm:py-2.5 shadow-[0_8px_22px_-12px_rgba(12,25,17,0.15)] hover:bg-[#ECEBE0]/70 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25';

  const renderRow = (option: (typeof allCurrencies)[number]) => {
    const isSelected = option.code === value.toUpperCase();
    return (
      <button
        key={option.code}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => {
          onChange(option.code);
          setOpen(false);
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] text-left transition-colors cursor-pointer ${
          isSelected
            ? 'bg-[#DFECDF] text-[#0C1911]'
            : 'text-[#0C1911] hover:bg-[#F6F5EC]'
        }`}
      >
        <div className="min-w-0 flex items-center gap-2">
          <span className="inline-flex items-center justify-center min-w-[38px] rounded-full bg-[#ECEBE0]/80 px-2 py-0.5 text-[11px] font-bold text-[#0C1911] tabular-nums shrink-0">
            {option.code}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{option.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-xs font-semibold text-[#4B5A50] tabular-nums">
            {option.symbol}
          </span>
          {isSelected && (
            <Check className="w-3.5 h-3.5 text-[#0C1911]" aria-hidden="true" />
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      className={`relative ${variant === 'field' ? 'w-full' : 'shrink-0'}`}
      ref={containerRef}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={triggerClass}
      >
        <span className="tabular-nums truncate">
          {variant === 'field'
            ? `${selected.code} ${selected.symbol} — ${selected.name}`
            : selected.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#4B5A50] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Global currency options"
          className={`absolute ${
            align === 'left' ? 'left-0' : 'right-0'
          } mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] rounded-[24px] bg-white p-2 shadow-[0_24px_56px_-14px_rgba(12,25,17,0.26)] z-50 animate-fade-in`}
        >
          <div className="relative px-1 pb-2">
            <Search
              className="pointer-events-none absolute left-4 top-2.5 w-3.5 h-3.5 text-[#4B5A50]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, or country..."
              aria-label="Search global currencies"
              className="w-full rounded-full bg-[#F6F5EC] pl-9 pr-4 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/75 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </div>

          <div className="max-h-64 overflow-y-auto space-y-0.5 pr-0.5">
            {popular.length > 0 && (
              <>
                <p className="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#4B5A50]/80">
                  Popular
                </p>
                {popular.map(renderRow)}
                <p className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#4B5A50]/80">
                  All Currencies ({allCurrencies.length})
                </p>
              </>
            )}

            {others.map(renderRow)}

            {filteredCount === 0 && (
              <p className="px-3 py-5 text-xs text-[#4B5A50] text-center">
                No currencies match &ldquo;{search}&rdquo;.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
