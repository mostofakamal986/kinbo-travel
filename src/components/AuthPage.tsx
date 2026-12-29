import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { detectUserCountry } from '../data/countries';
import { AuthFormMode } from '../types/auth';
import { CountryDropdownPill } from './CountryDropdownPill';
import { KinboLogo } from './KinboLogo';
import { UnsplashPhoto } from './UnsplashPhoto';

const ALPINE_LAKE_QUERY = 'Oeschinensee turquoise alpine lake Swiss Alps mountains';

interface AuthPageProps {
  initialMode?: AuthFormMode;
  onBackToHome: () => void;
  onNeedsConfirmation: () => void;
  onAuthenticated: () => void;
}

export function AuthPage({
  initialMode = 'signup',
  onBackToHome,
  onNeedsConfirmation,
  onAuthenticated,
}: AuthPageProps) {
  const { signUp, signIn, signInWithGoogle, sendPasswordReset, isDemoMode } =
    useAuth();

  const [mode, setMode] = useState<AuthFormMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [country, setCountry] = useState('Bangladesh');
  const [countryAutoDetected, setCountryAutoDetected] = useState(false);
  const [detectingCountry, setDetectingCountry] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg(null);
    setInfoMsg(null);
  }, [initialMode]);

  useEffect(() => {
    let mounted = true;
    detectUserCountry().then((result) => {
      if (!mounted) return;
      setCountry(result.name);
      setCountryAutoDetected(result.autoDetected);
      setDetectingCountry(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const switchMode = (nextMode: AuthFormMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (mode === 'forgot') {
      if (!emailValid) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      setSubmitting(true);
      const res = await sendPasswordReset(trimmedEmail);
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not send reset email.');
        return;
      }
      setInfoMsg(res.message || 'Check your inbox for a reset link.');
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      const cleanedUsername = username.trim().replace(/^@/, '');
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanedUsername)) {
        setErrorMsg(
          'Username should be 3–24 characters using letters, numbers, or underscores.'
        );
        return;
      }
      if (!emailValid) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }

      setSubmitting(true);
      const res = await signUp({
        fullName: fullName.trim(),
        username: cleanedUsername,
        email: trimmedEmail,
        password,
        country,
      });
      setSubmitting(false);

      if (!res.ok) {
        setErrorMsg(res.error || 'Unable to create your account right now.');
        return;
      }

      if (res.needsEmailConfirmation) {
        onNeedsConfirmation();
      } else {
        onAuthenticated();
      }
      return;
    }

    // Sign-in mode
    if (!emailValid) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 1) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await signIn({
      email: trimmedEmail,
      password,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid email or password.');
      return;
    }

    if (res.needsEmailConfirmation) {
      onNeedsConfirmation();
    } else {
      onAuthenticated();
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setGoogleSubmitting(true);
    const res = await signInWithGoogle();
    setGoogleSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Google sign-in could not be completed.');
      return;
    }
    if (!res.needsEmailConfirmation) {
      onAuthenticated();
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5EC] text-[#0C1911] flex flex-col">
      {/* Minimal Top Header */}
      <header className="w-full max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHome}
          className="group inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/25 rounded-full pr-1"
          aria-label="Back to Kinbo Travel Home"
        >
          <KinboLogo compactOnMobile />
        </button>

        {mode === 'signup' ? (
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className="inline-flex items-center rounded-full bg-white hover:bg-[#ECEBE0] px-4 py-2 text-xs sm:text-sm font-medium text-[#0C1911] shadow-[0_8px_22px_-12px_rgba(12,25,17,0.14)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline text-[#4B5A50] mr-1.5">
              Already have an account?
            </span>
            <span className="font-semibold">Sign in</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className="inline-flex items-center rounded-full bg-white hover:bg-[#ECEBE0] px-4 py-2 text-xs sm:text-sm font-medium text-[#0C1911] shadow-[0_8px_22px_-12px_rgba(12,25,17,0.14)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline text-[#4B5A50] mr-1.5">
              New here?
            </span>
            <span className="font-semibold">Create account</span>
          </button>
        )}
      </header>

      {/* Responsive Split Layout (Desktop) / Stacked (Mobile) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 pt-4 pb-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Alpine Lake Card */}
          <div className="lg:col-span-6 order-2 lg:order-1 flex">
            <div className="w-full flex flex-col rounded-[32px] bg-[#DFECDF] overflow-hidden shadow-[0_24px_60px_-24px_rgba(12,25,17,0.16)]">
              <div className="relative h-60 sm:h-72 lg:flex-1 lg:min-h-[340px] w-full bg-[#b9d0cb] overflow-hidden">
                <UnsplashPhoto
                  query={ALPINE_LAKE_QUERY}
                  alt="Turquoise alpine lake surrounded by forested Swiss mountains"
                  orientation="portrait"
                  fallbackLabel="Oeschinensee, Swiss Alps"
                  fallbackGradient="from-[#5d8287] via-[#9bb8b3] to-[#dfecdf]"
                  showCredit
                  loading="eager"
                  className="h-full w-full object-cover object-center"
                />

                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0C1911]/20 to-transparent"
                  aria-hidden="true"
                />

                {/* Smooth Curved SVG Bottom Edge Mask blending into #DFECDF */}
                <svg
                  viewBox="0 0 640 56"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-px inset-x-0 w-full h-12 block"
                  aria-hidden="true"
                >
                  <path
                    d="M0,26 C180,62 460,0 640,34 L640,56 L0,56 Z"
                    fill="#DFECDF"
                  />
                </svg>
              </div>

              <div className="px-7 sm:px-9 pt-2 pb-8 sm:pb-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BDD634] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] shadow-[0_6px_16px_-10px_rgba(12,25,17,0.2)]">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>150 Free Coins on Signup</span>
                </span>

                <h2 className="mt-5 font-display font-extrabold text-[28px] sm:text-[34px] leading-[1.12] tracking-[-0.025em] text-[#0C1911] text-balance">
                  Plan your dream trip anywhere with AI
                </h2>

                <p className="mt-3 text-[15px] leading-relaxed text-[#4B5A50] max-w-[42ch]">
                  Craft calm, day-by-day itineraries with realistic transit,
                  boutique stays, and curated local stops in seconds.
                </p>

                <div className="mt-6 pt-5 border-t border-[#0C1911]/[0.08] flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#0C1911]/85">
                  <ShieldCheck
                    className="w-4 h-4 text-[#0C1911] shrink-0"
                    aria-hidden="true"
                  />
                  <span>No credit card required · Coins never expire</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Borderless Form directly on #F6F5EC */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center">
            <div className="w-full max-w-[460px] py-2 lg:py-6">
              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5A50] hover:text-[#0C1911] mb-5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to sign in</span>
                </button>
              )}

              <h1 className="font-display font-extrabold text-[30px] sm:text-[34px] tracking-[-0.03em] text-[#0C1911] leading-tight">
                {mode === 'signup'
                  ? 'Create your account'
                  : mode === 'signin'
                  ? 'Welcome back'
                  : 'Reset your password'}
              </h1>

              <p className="mt-2 text-[15px] text-[#4B5A50]">
                {mode === 'signup'
                  ? 'Start planning smarter routes with 150 complimentary coins.'
                  : mode === 'signin'
                  ? 'Sign in to access your saved escapes and travel coins.'
                  : 'Enter your email address and we will send you a reset link.'}
              </p>

              {isDemoMode && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#ECEBE0] px-3.5 py-1.5 text-xs font-medium text-[#4B5A50]">
                  <span>Demo auth mode active (no Supabase keys detected)</span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-5 rounded-[20px] bg-[#FCF6B1] px-4 py-3 text-sm font-medium text-[#0C1911]"
                >
                  {errorMsg}
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="mt-5 rounded-[20px] bg-[#DFECDF] px-4 py-3 text-sm font-medium text-[#0C1911]"
                >
                  {infoMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-3.5" noValidate>
                {mode === 'signup' && (
                  <>
                    <div className="relative">
                      <label htmlFor="auth-fullname" className="sr-only">
                        Full Name
                      </label>
                      <User
                        className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-fullname"
                        type="text"
                        autoComplete="name"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-full bg-white pl-12 pr-5 py-3.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/70 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634] transition-shadow"
                      />
                    </div>

                    <div className="relative">
                      <label htmlFor="auth-username" className="sr-only">
                        Username
                      </label>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#4B5A50]"
                      >
                        @
                      </span>
                      <input
                        id="auth-username"
                        type="text"
                        autoComplete="username"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full rounded-full bg-white pl-12 pr-5 py-3.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/70 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634] transition-shadow"
                      />
                    </div>
                  </>
                )}

                <div className="relative">
                  <label htmlFor="auth-email" className="sr-only">
                    Email Address
                  </label>
                  <Mail
                    className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-full bg-white pl-12 pr-5 py-3.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/70 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634] transition-shadow"
                  />
                </div>

                {mode !== 'forgot' && (
                  <div className="relative">
                    <label htmlFor="auth-password" className="sr-only">
                      Password
                    </label>
                    <Lock
                      className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        mode === 'signup' ? 'new-password' : 'current-password'
                      }
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-full bg-white pl-12 pr-12 py-3.5 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/70 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634] transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-[#4B5A50] hover:text-[#0C1911] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {mode === 'signup' && (
                  <CountryDropdownPill
                    value={country}
                    autoDetected={countryAutoDetected}
                    detecting={detectingCountry}
                    onChange={(selected) => {
                      setCountry(selected);
                      setCountryAutoDetected(false);
                    }}
                  />
                )}

                {mode === 'signin' && (
                  <div className="flex justify-end px-2">
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-[#4B5A50] hover:text-[#0C1911] transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] disabled:opacity-70 active:scale-[0.99] text-[#0C1911] font-semibold text-[15px] py-3.5 px-6 shadow-[0_14px_28px_-14px_rgba(12,25,17,0.22)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1911]/30"
                >
                  <span>
                    {submitting
                      ? mode === 'signup'
                        ? 'Creating account…'
                        : mode === 'signin'
                        ? 'Signing in…'
                        : 'Sending reset link…'
                      : mode === 'signup'
                      ? 'Create Account & Claim 150 Coins'
                      : mode === 'signin'
                      ? 'Sign In'
                      : 'Send Reset Link'}
                  </span>
                  {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
                </button>
              </form>

              {mode !== 'forgot' && (
                <>
                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#0C1911]/[0.09]" />
                    <span className="text-xs font-medium text-[#4B5A50] whitespace-nowrap">
                      or continue with
                    </span>
                    <span className="h-px flex-1 bg-[#0C1911]/[0.09]" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleGoogleAuth}
                      disabled={googleSubmitting}
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white hover:bg-[#ECEBE0] disabled:opacity-65 py-3 px-4 text-sm font-medium text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                        />
                      </svg>
                      <span>
                        {googleSubmitting ? 'Connecting…' : 'Continue with Google'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled
                      title="Apple sign-in is coming soon"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white/75 py-3 px-4 text-sm font-medium text-[#4B5A50] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.08)] cursor-not-allowed whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 fill-[#0C1911]/55 shrink-0"
                        aria-hidden="true"
                      >
                        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                      </svg>
                      <span>Apple (Coming Soon)</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
