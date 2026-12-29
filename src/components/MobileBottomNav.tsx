import { Compass, Coins, Home, User } from 'lucide-react';
import { NavSectionId } from '../types/travel';

interface MobileBottomNavProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
  onOpenAuthPreview: (context?: string) => void;
}

export function MobileBottomNav({
  activeSection,
  onNavigate,
  onOpenAuthPreview,
}: MobileBottomNavProps) {
  const items = [
    {
      id: 'home' as const,
      label: 'Home',
      icon: Home,
      action: () => onNavigate('home'),
      active: activeSection === 'home',
    },
    {
      id: 'explore' as const,
      label: 'Explore',
      icon: Compass,
      action: () => onNavigate('explore'),
      active: activeSection === 'explore',
    },
    {
      id: 'pricing' as const,
      label: 'Pricing',
      icon: Coins,
      action: () => onNavigate('pricing'),
      active: activeSection === 'pricing',
    },
    {
      id: 'account' as const,
      label: 'Account',
      icon: User,
      action: () => onOpenAuthPreview('Account & 150 Free Coins'),
      active: false,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-4 inset-x-4 z-40 max-w-sm mx-auto"
    >
      <div className="grid grid-cols-4 gap-1 bg-white/95 backdrop-blur-md rounded-full p-1.5 shadow-[0_16px_40px_-10px_rgba(12,25,17,0.22)]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/20 ${
                item.active
                  ? 'bg-[#DFECDF] text-[#0C1911] font-semibold'
                  : 'text-[#4B5A50] hover:text-[#0C1911]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={item.active ? 2.2 : 1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
