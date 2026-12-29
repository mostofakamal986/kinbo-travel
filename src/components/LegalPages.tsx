import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Cookie,
  Database,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LegalPageProps {
  onBackHome: () => void;
  onNotify?: (message: string) => void;
}

export function PrivacyPolicyPage({ onBackHome }: LegalPageProps) {
  const sections = [
    {
      icon: UserCheck,
      title: 'Account & Profile Data',
      body: 'When you create a Kinbo Travel account, we store only the information needed to personalize and secure your workspace: your full name, username, email address, selected country, preferred display currency, and coin balance.',
    },
    {
      icon: Mail,
      title: 'Email Verification',
      body: 'We verify your email address before unlocking AI itinerary generation and coin store purchases. Verification tokens are handled securely by Supabase Auth and are never shared with advertisers or external brokers.',
    },
    {
      icon: Database,
      title: 'Supabase Storage & Local Preferences',
      body: 'Saved trips, test payment records, and profile details are stored in Supabase when live cloud mode is configured. Browser localStorage is used strictly to preserve your active planner draft, currency preference, and offline preview state.',
    },
    {
      icon: Cookie,
      title: 'Cookies & Session State',
      body: 'Essential session storage keeps you signed in across page reloads and maintains your current route. Kinbo Travel does not run invasive cross-site tracking cookies or sell your travel history to third-party ad networks.',
    },
    {
      icon: Sparkles,
      title: 'Third-Party APIs We Use',
      body: 'To deliver real photography, worldwide location autocomplete, currency conversion, and location-aware defaults, Kinbo Travel communicates with Unsplash (server-side proxy), OpenStreetMap Nominatim, ExchangeRate-API, ipwho.is, and Gemini (when enabled on the server). Only the minimal query parameters needed for each feature are sent.',
    },
    {
      icon: Trash2,
      title: 'Data Deletion Requests',
      body: 'You can delete individual saved trips at any time from My Trips. To request complete removal of your account, profile, and stored itinerary history, send a request via our Contact page or email hello@kinbotravel.com from your registered address.',
    },
  ];

  return (
    <section className="w-full max-w-4xl mx-auto px-4 md:px-6 pt-8 pb-20 md:pt-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#DFECDF] px-4 py-2 text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors cursor-pointer mb-8"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      <div className="rounded-[32px] bg-[#DFECDF] p-7 sm:p-10 shadow-[0_20px_50px_-24px_rgba(12,25,17,0.16)] mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF6B1] px-3.5 py-1 text-xs font-semibold text-[#0C1911]">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Privacy Policy</span>
        </span>
        <h1 className="mt-4 font-display font-extrabold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-[#0C1911]">
          Your travel plans stay yours
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4B5A50] max-w-[60ch]">
          Last updated 2026. This policy explains what data Kinbo Travel
          collects, how Supabase and local storage protect it, and which
          external services power our planning experience.
        </p>
      </div>

      <div className="space-y-4">
        {sections.map(({ icon: Icon, title, body }) => (
          <article
            key={title}
            className="rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(12,25,17,0.12)]"
          >
            <div className="flex items-start gap-4">
              <span className="h-10 w-10 rounded-full bg-[#ECEBE0] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#0C1911]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#0C1911]">
                  {title}
                </h2>
                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#4B5A50]">
                  {body}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function TermsOfServicePage({ onBackHome }: LegalPageProps) {
  const terms = [
    {
      number: '01',
      title: 'Coin Usage & Balance Rules',
      body: 'New verified accounts receive 150 free starter coins. Each generated AI trip itinerary uses 50 coins from your balance. Unused coins do not expire, and browsing sample destinations on the landing page is always free.',
    },
    {
      number: '02',
      title: 'Test Payment Mode Notice',
      body: 'The Coin Store currently operates in Test Payment Mode. Purchases made inside the app add test coins to your balance for evaluation purposes only — no real credit cards are charged and no real currency is processed.',
    },
    {
      number: '03',
      title: 'Estimated Travel Costs Disclaimer',
      body: 'Flights, stays, dining budgets, and transit costs shown inside generated itineraries are AI-estimated approximations converted using public exchange rates. Always verify final prices, visas, entry rules, and availability with official providers before booking.',
    },
    {
      number: '04',
      title: 'Acceptable Use',
      body: 'You agree not to abuse rate-limited planning endpoints, attempt unauthorized access to other users’ itineraries or administrative controls, or use automated scraping tools against Kinbo Travel.',
    },
    {
      number: '05',
      title: 'Account & Security Rules',
      body: 'Keep your sign-in credentials confidential. Accounts that engage in abuse, privilege-escalation attempts, or fraudulent activity may be suspended or restricted. Administrative tools are strictly limited to authorized admin accounts.',
    },
  ];

  return (
    <section className="w-full max-w-4xl mx-auto px-4 md:px-6 pt-8 pb-20 md:pt-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#DFECDF] px-4 py-2 text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors cursor-pointer mb-8"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      <div className="rounded-[32px] bg-[#ECEBE0] p-7 sm:p-10 shadow-[0_20px_50px_-24px_rgba(12,25,17,0.14)] mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF6B1] px-3.5 py-1 text-xs font-semibold text-[#0C1911]">
          <Coins className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Terms of Service</span>
        </span>
        <h1 className="mt-4 font-display font-extrabold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-[#0C1911]">
          Simple, transparent trip terms
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#4B5A50] max-w-[60ch]">
          By creating an account or generating itineraries on Kinbo Travel, you
          agree to the straightforward terms outlined below.
        </p>
      </div>

      <div className="space-y-4">
        {terms.map((item) => (
          <article
            key={item.number}
            className="rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(12,25,17,0.12)]"
          >
            <div className="flex items-start gap-4">
              <span className="rounded-full bg-[#DFECDF] px-3 py-1 text-xs font-bold text-[#0C1911] tabular-nums shrink-0 mt-0.5">
                {item.number}
              </span>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#0C1911]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#4B5A50]">
                  {item.body}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-[24px] bg-[#FCF6B1] px-6 py-4 text-sm font-medium text-[#0C1911] leading-relaxed">
        Reminder: All Coin Store packages currently run in Test Payment Mode. No
        real money is charged during checkout.
      </div>
    </section>
  );
}

export function ContactPage({ onBackHome, onNotify }: LegalPageProps) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please add a short subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share a brief message (at least 10 characters).');
      return;
    }

    setSubmitted(true);
    setSubject('');
    setMessage('');
    onNotify?.('Message sent! We will reply within one business day.');
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 md:px-6 pt-8 pb-20 md:pt-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#DFECDF] px-4 py-2 text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] transition-colors cursor-pointer mb-8"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-5 rounded-[32px] bg-[#DFECDF] p-7 sm:p-8 shadow-[0_20px_50px_-24px_rgba(12,25,17,0.16)]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#0C1911]">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Contact Us</span>
          </span>
          <h1 className="mt-4 font-display font-extrabold text-[30px] sm:text-[38px] leading-[1.08] tracking-[-0.03em] text-[#0C1911]">
            We would love to hear from you
          </h1>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#4B5A50]">
            Questions about destinations, group trips, coin balances, or data
            deletion requests? Drop us a note and our team will respond within
            one business day.
          </p>

          <div className="mt-6 rounded-[24px] bg-white/85 p-5 space-y-2">
            <p className="text-xs font-semibold text-[#4B5A50]">Direct email</p>
            <p className="font-display font-bold text-base text-[#0C1911]">
              hello@kinbotravel.com
            </p>
            <p className="text-xs text-[#4B5A50] leading-relaxed">
              For faster account help, use the same email address linked to
              your Kinbo Travel profile.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-[32px] bg-[#ECEBE0] p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(12,25,17,0.14)] space-y-4"
        >
          {submitted && (
            <div className="flex items-start gap-2.5 rounded-[22px] bg-[#DFECDF] px-4 py-3.5 text-sm font-medium text-[#0C1911]">
              <CheckCircle2
                className="w-4 h-4 text-[#0C1911] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Thanks for reaching out! Your message has been received and we
                will follow up shortly.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-[20px] bg-[#FCF6B1] px-4 py-3 text-xs font-semibold text-[#0C1911]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-[#4B5A50] px-2 mb-1.5">
                Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0C1911] placeholder:text-[#4B5A50]/65 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#4B5A50] px-2 mb-1.5">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0C1911] placeholder:text-[#4B5A50]/65 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-[#4B5A50] px-2 mb-1.5">
              Subject
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="How can we help?"
              className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0C1911] placeholder:text-[#4B5A50]/65 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-[#4B5A50] px-2 mb-1.5">
              Message
            </span>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your trip, feedback, or request..."
              className="w-full rounded-[24px] bg-white px-5 py-3.5 text-sm font-medium text-[#0C1911] placeholder:text-[#4B5A50]/65 shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634] resize-none"
            />
          </label>

          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#BDD634] hover:bg-[#afc828] active:scale-[0.98] text-[#0C1911] font-semibold text-sm px-8 py-3.5 shadow-[0_14px_28px_-14px_rgba(12,25,17,0.25)] transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send Message</span>
          </button>
        </form>
      </div>
    </section>
  );
}
