import { Shield } from 'lucide-react';
import { KinboLogo } from './KinboLogo';

interface FooterProps {
  showDemoAdminToggle?: boolean;
  showAdminPortalLink?: boolean;
  demoAdminEnabled?: boolean;
  onToggleDemoAdmin?: () => void;
  onOpenAdmin?: () => void;
  onOpenLegal: (type: 'privacy' | 'terms' | 'contact') => void;
}

export function Footer({
  showDemoAdminToggle = false,
  showAdminPortalLink = false,
  demoAdminEnabled = false,
  onToggleDemoAdmin,
  onOpenAdmin,
  onOpenLegal,
}: FooterProps) {
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-10 pb-28 md:pb-12">
      <div className="border-t border-[#0C1911]/[0.08] pt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
          <KinboLogo size="sm" />
          <p className="text-xs sm:text-sm text-[#4B5A50]">
            © 2026 Kinbo Travel
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="text-sm font-medium text-[#4B5A50] hover:text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="text-sm font-medium text-[#4B5A50] hover:text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('contact')}
            className="text-sm font-medium text-[#4B5A50] hover:text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap"
          >
            Contact
          </button>

          {showDemoAdminToggle && (
            <button
              type="button"
              onClick={onToggleDemoAdmin}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                demoAdminEnabled
                  ? 'bg-[#0C1911] text-[#BDD634]'
                  : 'bg-[#ECEBE0] hover:bg-[#FCF6B1] text-[#0C1911]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{demoAdminEnabled ? 'Open Demo Admin' : 'Demo Admin'}</span>
            </button>
          )}

          {!showDemoAdminToggle && showAdminPortalLink && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0C1911] text-[#BDD634] px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Panel</span>
            </button>
          )}
        </nav>
      </div>
    </footer>
  );
}
