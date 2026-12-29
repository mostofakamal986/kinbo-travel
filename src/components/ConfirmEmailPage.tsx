import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { KinboLogo } from './KinboLogo';

interface ConfirmEmailPageProps {
  onBackToHome: () => void;
  onVerified: () => void;
  onChangeEmail: () => void;
}

export function ConfirmEmailPage({
  onBackToHome,
  onVerified,
  onChangeEmail,
}: ConfirmEmailPageProps) {
  const {
    user,
    isDemoMode,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOut,
  } = useAuth();

  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const res = await resendVerificationEmail();
    setResending(false);

    if (!res.ok) {
      setErrorMessage(res.error || 'Could not resend verification email.');
      return;
    }
    setCooldown(60);
    setStatusMessage(
      res.message || 'Verification link resent! Please check your inbox.'
    );
  };

  const handleVerifyCheck = async () => {
    setChecking(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const res = await refreshVerificationStatus();
    setChecking(false);

    if (res.ok) {
      onVerified();
      return;
    }
    setErrorMessage(
      res.error || 'Email is not verified yet. Please check your inbox.'
    );
  };

  const handleChangeEmail = async () => {
    await signOut();
    onChangeEmail();
  };

  return (
    <div className="min-h-screen bg-[#F6F5EC] text-[#0C1911] flex flex-col">
      {/* Minimal Header */}
      <header className="w-full max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHome}
          className="cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25 rounded-full pr-1"
          aria-label="Preview landing page"
        >
          <KinboLogo compactOnMobile />
        </button>

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center rounded-full bg-white hover:bg-[#ECEBE0] px-4 py-2 text-xs sm:text-sm font-medium text-[#0C1911] shadow-[0_8px_22px_-12px_rgba(12,25,17,0.14)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Explore landing
        </button>
      </header>

      {/* Borderless Centered Confirmation Experience */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 pb-20">
        <div className="w-full max-w-md text-center flex flex-col items-center">
          <div className="h-20 w-20 rounded-full bg-[#DFECDF] flex items-center justify-center shadow-[0_14px_34px_-16px_rgba(12,25,17,0.16)] mb-7">
            <Mail className="w-9 h-9 text-[#0C1911]" strokeWidth={1.7} />
          </div>

          <h1 className="font-display font-extrabold text-[30px] sm:text-[34px] tracking-[-0.03em] text-[#0C1911] leading-tight text-balance">
            Confirm your email address
          </h1>

          <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4B5A50]">
            We&apos;ve sent a verification link to your inbox.
          </p>

          {user?.email && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.12)] max-w-full">
              <span className="truncate">{user.email}</span>
            </div>
          )}

          {isDemoMode && (
            <p className="mt-4 rounded-[20px] bg-[#ECEBE0]/85 px-4 py-2.5 text-xs font-medium text-[#4B5A50] max-w-sm">
              Demo mode: Click &ldquo;I&apos;ve Verified My Email&rdquo; below to
              simulate confirmation, or visit the landing page to preview the
              persistent verification banner.
            </p>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-4 w-full rounded-[20px] bg-[#DFECDF] px-4 py-3 text-sm font-medium text-[#0C1911] inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 w-full rounded-[20px] bg-[#FCF6B1] px-4 py-3 text-sm font-medium text-[#0C1911]"
            >
              {errorMessage}
            </div>
          )}

          <div className="mt-7 w-full space-y-3">
            <button
              type="button"
              onClick={handleVerifyCheck}
              disabled={checking}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] disabled:opacity-70 active:scale-[0.99] text-[#0C1911] font-semibold text-[15px] py-3.5 px-6 shadow-[0_14px_28px_-14px_rgba(12,25,17,0.22)] transition-all duration-200 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {checking ? 'Checking status…' : "I've Verified My Email"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="w-full inline-flex items-center justify-center rounded-full bg-white hover:bg-[#ECEBE0] disabled:opacity-65 disabled:cursor-not-allowed text-[#0C1911] font-medium text-sm py-3.5 px-6 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.12)] transition-colors cursor-pointer"
            >
              {resending
                ? 'Sending link…'
                : cooldown > 0
                ? `Resend Verification Email (${cooldown}s)`
                : 'Resend Verification Email'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleChangeEmail}
            className="mt-6 text-sm font-medium text-[#4B5A50] hover:text-[#0C1911] underline underline-offset-4 transition-colors cursor-pointer"
          >
            Change Email / Sign Out
          </button>
        </div>
      </main>
    </div>
  );
}
