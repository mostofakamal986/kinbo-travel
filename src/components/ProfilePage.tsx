import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Coins,
  Globe,
  Mail,
  Receipt,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CurrencyCode } from '../types/travel';
import { CountryDropdownPill } from './CountryDropdownPill';
import { CurrencyDropdown } from './CurrencyDropdown';

interface ProfilePageProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onOpenCoinStore: () => void;
  onOpenConfirmEmail: () => void;
  onRequireAuth: () => void;
  onNotify: (message: string) => void;
}

export function ProfilePage({
  currency,
  onCurrencyChange,
  onOpenCoinStore,
  onOpenConfirmEmail,
  onRequireAuth,
  onNotify,
}: ProfilePageProps) {
  const { user, transactions, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [country, setCountry] = useState(user?.country ?? 'Bangladesh');
  const [defaultCurrency, setDefaultCurrency] = useState<CurrencyCode>(
    user?.defaultCurrency ?? currency
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentQuery, setPaymentQuery] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setUsername(user.username);
    setCountry(user.country);
    setDefaultCurrency(user.defaultCurrency ?? currency);
  }, [user, currency]);

  const filteredTx = useMemo(() => {
    const q = paymentQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.id.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q)
    );
  }, [transactions, paymentQuery]);

  if (!user) {
    return (
      <section className="w-full max-w-2xl mx-auto px-4 md:px-6 pt-12 pb-28 text-center">
        <div className="rounded-[32px] bg-[#ECEBE0] p-10 flex flex-col items-center">
          <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center mb-5 shadow-[0_10px_24px_-12px_rgba(12,25,17,0.12)]">
            <User className="w-7 h-7 text-[#0C1911]" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#0C1911]">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-[#4B5A50] max-w-sm">
            Manage your account settings, default currency, coin balance, and
            payment history in one calm space.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-6 rounded-full bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911] font-semibold text-sm px-7 py-3.5 cursor-pointer"
          >
            Sign In / Create Account
          </button>
        </div>
      </section>
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    const res = await updateProfile({
      fullName,
      username,
      country,
      defaultCurrency,
    });
    setSaving(false);

    if (!res.ok) {
      setFormError(res.error || 'Could not update profile.');
      return;
    }
    onCurrencyChange(defaultCurrency);
    onNotify('Profile settings saved.');
  };

  const initial = user.fullName.trim().charAt(0).toUpperCase() || 'T';

  return (
    <section className="w-full max-w-7xl mx-auto px-4 md:px-6 pt-6 pb-28 md:pt-8 md:pb-20">
      <div className="mb-7">
        <h1 className="font-display font-extrabold text-[30px] sm:text-[36px] tracking-[-0.03em] text-[#0C1911]">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm sm:text-[15px] text-[#4B5A50]">
          Update your traveler details, default currency, and review test coin
          receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT COMPACT SIDEBAR CARD */}
        <aside className="lg:col-span-4 rounded-[32px] bg-[#DFECDF] p-7 shadow-[0_18px_42px_-22px_rgba(12,25,17,0.14)] flex flex-col items-center text-center">
          <div className="h-20 w-20 rounded-full bg-[#0C1911] text-[#BDD634] font-display font-extrabold text-3xl flex items-center justify-center shadow-[0_12px_28px_-12px_rgba(12,25,17,0.28)]">
            {initial}
          </div>

          <h2 className="mt-4 font-display font-extrabold text-2xl text-[#0C1911] tracking-tight">
            {user.fullName}
          </h2>
          <p className="text-sm font-medium text-[#4B5A50]">@{user.username}</p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#0C1911]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Email Verified ✓</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenConfirmEmail}
                className="inline-flex items-center gap-1 rounded-full bg-[#FCF6B1] px-3.5 py-1 text-xs font-semibold text-[#0C1911] cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pending Verification</span>
              </button>
            )}

            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECEBE0] px-3.5 py-1 text-xs font-medium text-[#0C1911]">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{user.country}</span>
            </span>
          </div>

          {/* Coin Balance Block */}
          <div className="mt-6 w-full rounded-[24px] bg-white p-5 shadow-[0_10px_24px_-16px_rgba(12,25,17,0.12)] flex items-center justify-between gap-3 text-left">
            <div>
              <p className="text-[11px] font-medium text-[#4B5A50]">
                Coin Balance
              </p>
              <p className="mt-0.5 font-display font-extrabold text-2xl text-[#0C1911] tabular-nums inline-flex items-center gap-1.5">
                <Coins className="w-5 h-5" aria-hidden="true" />
                {new Intl.NumberFormat('en-US').format(user.coins)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCoinStore}
              className="rounded-full bg-[#BDD634] hover:bg-[#afc828] px-4 py-2 text-xs font-bold text-[#0C1911] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Top Up
            </button>
          </div>
        </aside>

        {/* RIGHT EDIT FORM + PAYMENT HISTORY */}
        <div className="lg:col-span-8 space-y-7">
          {/* Edit Form Card */}
          <form
            onSubmit={handleSave}
            className="rounded-[32px] bg-[#ECEBE0] p-6 sm:p-8 space-y-5"
          >
            <h3 className="font-display font-bold text-xl text-[#0C1911]">
              Account Preferences
            </h3>

            {formError && (
              <div
                role="alert"
                className="rounded-[18px] bg-[#FCF6B1] px-4 py-3 text-xs font-semibold text-[#0C1911]"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-fullname"
                  className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0C1911] shadow-[0_6px_18px_-12px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-username"
                  className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5"
                >
                  Username
                </label>
                <input
                  id="profile-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-full bg-white px-5 py-3 text-sm font-medium text-[#0C1911] shadow-[0_6px_18px_-12px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <span className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                  Country
                </span>
                <CountryDropdownPill
                  value={country}
                  autoDetected={false}
                  detecting={false}
                  onChange={setCountry}
                />
              </div>

              <div className="relative">
                <span className="block text-xs font-semibold text-[#4B5A50] px-3 mb-1.5">
                  Default Currency
                </span>
                <CurrencyDropdown
                  value={defaultCurrency}
                  onChange={setDefaultCurrency}
                  align="left"
                  variant="field"
                  ariaLabel="Default currency"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#BDD634] hover:bg-[#afc828] disabled:opacity-70 text-[#0C1911] font-semibold text-sm px-7 py-3 shadow-[0_12px_26px_-12px_rgba(12,25,17,0.22)] transition-all cursor-pointer"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>

          {/* Payment History Card */}
          <div className="rounded-[32px] bg-white p-6 sm:p-8 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#0C1911]" aria-hidden="true" />
                <h3 className="font-display font-bold text-xl text-[#0C1911]">
                  Payment History
                </h3>
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={paymentQuery}
                  onChange={(e) => setPaymentQuery(e.target.value)}
                  placeholder="Search by Payment ID..."
                  aria-label="Search payment history"
                  className="w-full rounded-full bg-[#F6F5EC] pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
                />
              </div>
            </div>

            {filteredTx.length === 0 ? (
              <div className="rounded-[22px] bg-[#F6F5EC] px-6 py-10 text-center">
                <p className="font-display font-bold text-base text-[#0C1911]">
                  {transactions.length === 0
                    ? 'No coin purchases yet'
                    : 'No matching Payment ID found'}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#4B5A50]">
                  {transactions.length === 0
                    ? 'Visit the Coin Store to test a purchase and see receipts here.'
                    : 'Try another PAY-XXXXXX code.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="text-xs font-semibold text-[#4B5A50] border-b border-[#0C1911]/[0.07]">
                      <th className="pb-3 pr-3">Payment ID</th>
                      <th className="pb-3 pr-3">Date</th>
                      <th className="pb-3 pr-3">Coins Added</th>
                      <th className="pb-3 pr-3">Amount</th>
                      <th className="pb-3 pr-3">Mode</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0C1911]/[0.05]">
                    {filteredTx.map((tx) => {
                      const dateStr = new Date(tx.createdAt).toLocaleDateString(
                        'en-US',
                        { month: 'short', day: 'numeric', year: 'numeric' }
                      );
                      return (
                        <tr key={tx.id}>
                          <td className="py-3.5 pr-3 font-display font-bold text-[#0C1911] tabular-nums whitespace-nowrap">
                            {tx.id}
                          </td>
                          <td className="py-3.5 pr-3 text-[#4B5A50] whitespace-nowrap">
                            {dateStr}
                          </td>
                          <td className="py-3.5 pr-3 font-semibold text-[#0C1911] tabular-nums whitespace-nowrap">
                            +{new Intl.NumberFormat('en-US').format(tx.coins)}
                          </td>
                          <td className="py-3.5 pr-3 font-semibold text-[#0C1911] tabular-nums whitespace-nowrap">
                            {tx.amountFormatted}
                          </td>
                          <td className="py-3.5 pr-3 whitespace-nowrap">
                            <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C1911]">
                              Test Mode
                            </span>
                          </td>
                          <td className="py-3.5 text-right whitespace-nowrap">
                            <span className="inline-flex items-center rounded-full bg-[#DFECDF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C1911] capitalize">
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
