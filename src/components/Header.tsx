import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Check,
  Coins,
  Compass,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AuthUser } from '../types/auth';
import { CurrencyCode, NavSectionId } from '../types/travel';
import { CurrencyDropdown } from './CurrencyDropdown';
import { KinboLogo } from './KinboLogo';

interface HeaderProps {
  activeSection: NavSectionId | 'planner';
  currency: CurrencyCode;
  rates?: Record<string, number>;
  user?: AuthUser | null;
  embeddedInStickyShell?: boolean;
  showAdminAction?: boolean;
  onCurrencyChange: (code: CurrencyCode) => void;
  onNavigate: (section: NavSectionId) => void;
  onOpenPlanner: () => void;
  onOpenMyTrips: () => void;
  onOpenCoinStore: () => void;
  onOpenProfile: () => void;
  onOpenAdmin?: () => void;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onOpenConfirmEmail?: () => void;
  onSignOut?: () => void;
}

const NAV_ITEMS: { id: NavSectionId | 'planner'; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'planner', label: 'Planner' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
];

export function Header({
  activeSection,
  currency,
  rates,
  user = null,
  embeddedInStickyShell = false,
  showAdminAction = false,
  onCurrencyChange,
  onNavigate,
  onOpenPlanner,
  onOpenMyTrips,
  onOpenCoinStore,
  onOpenProfile,
  onOpenAdmin,
  onOpenAuth,
  onOpenConfirmEmail,
  onSignOut,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const userInitial = user?.fullName?.trim().charAt(0).toUpperCase() || 'T';
  const shortName = user?.fullName?.trim().split(/\s+/)[0] || 'Account';

  return (
    <header
      className={`${
        embeddedInStickyShell ? 'relative' : 'sticky top-0 z-40'
      } w-full bg-[#F6F5EC]/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled
          ? 'shadow-[0_6px_24px_-12px_rgba(12,25,17,0.12)]'
          : 'shadow-none'
      }`}
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4">
        {/* Left: Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25 rounded-full pr-1"
          aria-label="Kinbo Travel Home"
        >
          <KinboLogo compactOnMobile />
        </a>

        {/* Center: Floating White Pill Nav (Desktop only) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-white rounded-full p-1.5 shadow-[0_10px_28px_-14px_rgba(12,25,17,0.14)] whitespace-nowrap shrink-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  item.id === 'planner'
                    ? onOpenPlanner()
                    : onNavigate(item.id)
                }
                className={`px-3 lg:px-4 py-2 rounded-full text-xs lg:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25 ${
                  isActive
                    ? 'bg-[#DFECDF] text-[#0C1911] font-semibold'
                    : 'text-[#4B5A50] hover:text-[#0C1911] hover:bg-[#F6F5EC]/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Currency Dropdown + Primary Auth Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <CurrencyDropdown
            value={currency}
            rates={rates}
            onChange={onCurrencyChange}
            align="right"
            variant="pill"
            ariaLabel="Select global currency"
          />

          {user ? (
            <div className="relative shrink-0" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                className="inline-flex items-center gap-2 rounded-full bg-[#0C1911] hover:bg-[#1a2f22] text-white pl-1.5 pr-3 sm:pr-4 py-1.5 text-xs sm:text-sm font-medium shadow-[0_12px_28px_-14px_rgba(12,25,17,0.38)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634]"
              >
                <span className="h-7 w-7 rounded-full bg-[#BDD634] text-[#0C1911] font-display font-bold text-xs inline-flex items-center justify-center shrink-0">
                  {userInitial}
                </span>
                <span className="hidden sm:inline max-w-[96px] truncate">
                  {shortName}
                </span>
                <span className="inline-flex items-center gap-1 text-[#FCF6B1] text-xs font-semibold tabular-nums">
                  <Coins className="w-3 h-3" aria-hidden="true" />
                  {user.emailVerified ? user.coins : '0'}
                </span>
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-[24px] bg-white p-2 shadow-[0_22px_48px_-16px_rgba(12,25,17,0.22)] animate-fade-in z-50"
                >
                  <div className="px-3.5 py-2.5 border-b border-[#0C1911]/[0.06]">
                    <p className="font-display font-bold text-sm text-[#0C1911] truncate">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-[#4B5A50] truncate">
                      {user.email}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[#DFECDF] text-[#0C1911]">
                      {user.emailVerified ? (
                        <>
                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                          <span>Verified · {user.coins} Coins</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3 h-3" aria-hidden="true" />
                          <span>Pending confirmation</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-1.5 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenPlanner();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-sm font-medium text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
                    >
                      <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>AI Trip Planner</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenMyTrips();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-sm font-medium text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>My Trips</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenCoinStore();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-sm font-medium text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
                    >
                      <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Coin Store</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-sm font-medium text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Profile &amp; Settings</span>
                    </button>

                    {showAdminAction && onOpenAdmin && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2 text-sm font-semibold text-[#BDD634] bg-[#0C1911] hover:bg-[#1a2f22] transition-colors cursor-pointer"
                      >
                        <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Admin Panel</span>
                      </button>
                    )}

                    {!user.emailVerified && onOpenConfirmEmail && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenConfirmEmail();
                        }}
                        className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-medium text-[#0C1911] bg-[#FCF6B1]/70 hover:bg-[#FCF6B1] transition-colors cursor-pointer"
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Confirm Email</span>
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onSignOut?.();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-[14px] px-3.5 py-2.5 text-sm font-medium text-[#4B5A50] hover:bg-[#F6F5EC] hover:text-[#0C1911] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center justify-center bg-[#0C1911] text-white text-xs sm:text-sm font-medium rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 shadow-[0_12px_28px_-14px_rgba(12,25,17,0.38)] hover:bg-[#1a2f22] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDD634]"
            >
              <span className="hidden lg:inline">Sign In / Get 150 Coins</span>
              <span className="lg:hidden">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
