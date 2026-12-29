import { useEffect, useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface VerificationBannerProps {
  onOpenConfirmPage: () => void;
}

export function VerificationBanner({
  onOpenConfirmPage,
}: VerificationBannerProps) {
  const { user, resendVerificationEmail } = useAuth();
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  if (!user || user.emailVerified) return null;

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setFeedback(null);
    const result = await resendVerificationEmail();
    setResending(false);
    if (result.ok) {
      setCooldown(60);
      setFeedback('Link sent');
      window.setTimeout(() => setFeedback(null), 3500);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-[#FCF6B1] text-[#0C1911]"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs sm:text-[13px]">
        <div className="flex items-center gap-2 min-w-0">
          <Mail className="w-4 h-4 shrink-0 text-[#0C1911]" aria-hidden="true" />
          <p className="font-medium leading-snug">
            Please confirm your email address to unlock trip planning and claim
            your 150 free coins.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || resending}
            className="inline-flex items-center gap-1 rounded-full bg-white/80 hover:bg-white disabled:opacity-65 disabled:cursor-not-allowed px-3 py-1 text-xs font-semibold text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap"
          >
            {feedback ? (
              <>
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>{feedback}</span>
              </>
            ) : cooldown > 0 ? (
              <span className="tabular-nums">Resend ({cooldown}s)</span>
            ) : resending ? (
              <span>Sending…</span>
            ) : (
              <span>Resend</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenConfirmPage}
            className="inline-flex items-center rounded-full bg-[#0C1911] hover:bg-[#1a2f22] px-3.5 py-1 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Confirm email
          </button>
        </div>
      </div>
    </div>
  );
}
