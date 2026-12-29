import { useEffect, useState } from 'react';
import { Check, Coins, Copy, Shield, X } from 'lucide-react';
import { AdminUserRecord } from '../../types/admin';

interface EditCoinsDrawerProps {
  user: AdminUserRecord | null;
  onClose: () => void;
  onApply: (
    userId: string,
    nextCoins: number,
    nextRole: 'user' | 'admin'
  ) => void;
}

export function EditCoinsDrawer({
  user,
  onClose,
  onApply,
}: EditCoinsDrawerProps) {
  const [deltaStr, setDeltaStr] = useState('0');
  const [grantAdmin, setGrantAdmin] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDeltaStr('0');
    setGrantAdmin(user.role === 'admin');
    setCopied(false);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [user, onClose]);

  if (!user) return null;

  const parsedDelta = Number(deltaStr);
  const safeDelta = Number.isFinite(parsedDelta) ? Math.trunc(parsedDelta) : 0;
  const projectedBalance = Math.max(0, user.coins + safeDelta);

  const nudgeDelta = (amount: number) => {
    const next = safeDelta + amount;
    setDeltaStr(String(next));
  };

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0C1911]/35 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-coins-title"
    >
      <div
        className="w-full max-w-md h-full bg-[#F6F5EC] shadow-[-20px_0_60px_-20px_rgba(12,25,17,0.28)] p-6 sm:p-7 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#4B5A50]">
                Account Adjustment
              </p>
              <h2
                id="edit-coins-title"
                className="font-display font-extrabold text-2xl text-[#0C1911] tracking-tight"
              >
                Edit Coins &amp; Role
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0C1911] hover:bg-[#ECEBE0] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* User Identity Card */}
          <div className="rounded-[26px] bg-white p-5 space-y-3 shadow-[0_10px_28px_-18px_rgba(12,25,17,0.12)]">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-full bg-[#DFECDF] font-display font-extrabold text-lg text-[#0C1911] flex items-center justify-center shrink-0">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-base text-[#0C1911] truncate">
                  {user.fullName}
                </p>
                <p className="text-xs text-[#4B5A50] truncate">
                  @{user.username} · {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyUid}
              className="inline-flex items-center gap-2 rounded-full bg-[#F6F5EC] hover:bg-[#ECEBE0] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] transition-colors cursor-pointer tabular-nums max-w-full"
            >
              <span className="truncate">UID: {user.id}</span>
              {copied ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0 text-[#4B5A50]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Current & Projected Balance */}
          <div className="rounded-[26px] bg-[#DFECDF] p-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-[#4B5A50]">Current Coins</p>
              <p className="mt-1 font-display font-extrabold text-2xl text-[#0C1911] tabular-nums inline-flex items-center gap-1.5">
                <Coins className="w-5 h-5" aria-hidden="true" />
                {new Intl.NumberFormat('en-US').format(user.coins)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#4B5A50]">New Balance</p>
              <p className="mt-1 font-display font-extrabold text-2xl text-[#0C1911] tabular-nums">
                {new Intl.NumberFormat('en-US').format(projectedBalance)}
              </p>
            </div>
          </div>

          {/* Quick +50 / +200 / -50 Pills */}
          <div>
            <p className="text-xs font-semibold text-[#4B5A50] mb-2.5 px-1">
              Quick Adjustment
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {[50, 200, -50].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => nudgeDelta(amt)}
                  className="rounded-full bg-white hover:bg-[#BDD634] py-2.5 px-3 text-sm font-bold text-[#0C1911] shadow-[0_6px_16px_-10px_rgba(12,25,17,0.14)] transition-colors tabular-nums cursor-pointer"
                >
                  {amt > 0 ? `+${amt}` : amt}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Delta Input */}
          <div>
            <label
              htmlFor="admin-coin-delta"
              className="block text-xs font-semibold text-[#4B5A50] mb-1.5 px-2"
            >
              Custom Coin Delta (positive or negative)
            </label>
            <input
              id="admin-coin-delta"
              type="number"
              value={deltaStr}
              onChange={(e) => setDeltaStr(e.target.value)}
              placeholder="e.g. 150 or -50"
              className="w-full rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#0C1911] tabular-nums shadow-[0_8px_20px_-14px_rgba(12,25,17,0.12)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </div>

          {/* Grant Admin Role Toggle */}
          <div className="rounded-[24px] bg-[#ECEBE0] p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-9 w-9 rounded-full bg-white inline-flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-[#0C1911]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0C1911]">
                  Grant Admin Role
                </p>
                <p className="text-xs text-[#4B5A50]">
                  Allows access to all 5 admin views
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={grantAdmin}
              onClick={() => setGrantAdmin((g) => !g)}
              className={`relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${
                grantAdmin ? 'bg-[#0C1911]' : 'bg-white'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full transition-transform duration-200 ${
                  grantAdmin
                    ? 'translate-x-6 bg-[#BDD634]'
                    : 'translate-x-1 bg-[#4B5A50]/45'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="pt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-white hover:bg-[#ECEBE0] py-3 px-4 text-sm font-semibold text-[#0C1911] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onApply(user.id, projectedBalance, grantAdmin ? 'admin' : 'user')
            }
            className="flex-1 rounded-full bg-[#BDD634] hover:bg-[#afc828] py-3 px-4 text-sm font-semibold text-[#0C1911] shadow-[0_10px_24px_-12px_rgba(12,25,17,0.22)] transition-colors cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
