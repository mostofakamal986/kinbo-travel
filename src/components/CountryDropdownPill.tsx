import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { COUNTRY_OPTIONS } from '../data/countries';

interface CountryDropdownPillProps {
  value: string;
  autoDetected: boolean;
  detecting: boolean;
  onChange: (countryName: string) => void;
}

export function CountryDropdownPill({
  value,
  autoDetected,
  detecting,
  onChange,
}: CountryDropdownPillProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const hasCurrentInList = COUNTRY_OPTIONS.some(
    (c) => c.name.toLowerCase() === value.toLowerCase()
  );
  const options = hasCurrentInList
    ? COUNTRY_OPTIONS
    : [{ code: 'AUTO', name: value }, ...COUNTRY_OPTIONS];

  const filtered = options.filter((c) =>
    c.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 rounded-full bg-white px-5 py-3.5 text-sm text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634] transition-all cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5 min-w-0 truncate">
          <Globe className="w-4 h-4 text-[#4B5A50] shrink-0" aria-hidden="true" />
          <span className="truncate">
            <span className="text-[#4B5A50]">Country: </span>
            <span className="font-semibold text-[#0C1911]">
              {detecting ? 'Detecting…' : value}
            </span>
            {!detecting && autoDetected && (
              <span className="text-[#4B5A50] font-normal"> (Auto-detected)</span>
            )}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#4B5A50] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select country"
          className="absolute left-0 right-0 mt-2 rounded-[24px] bg-white p-2 shadow-[0_24px_48px_-16px_rgba(12,25,17,0.22)] z-50 animate-fade-in"
        >
          <div className="px-1 pb-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country..."
              className="w-full rounded-full bg-[#F6F5EC] px-4 py-2 text-xs text-[#0C1911] placeholder:text-[#4B5A50]/70 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </div>

          <div className="max-h-52 overflow-y-auto space-y-0.5 pr-1">
            {filtered.map((country) => {
              const selected =
                country.name.toLowerCase() === value.toLowerCase();
              return (
                <button
                  key={country.code + country.name}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(country.name);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[14px] text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#DFECDF] text-[#0C1911] font-semibold'
                      : 'text-[#4B5A50] hover:bg-[#F6F5EC] hover:text-[#0C1911]'
                  }`}
                >
                  <span className="truncate">{country.name}</span>
                  {selected && (
                    <Check
                      className="w-4 h-4 text-[#0C1911] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="px-3.5 py-3 text-xs text-[#4B5A50] text-center">
                No matching countries found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
