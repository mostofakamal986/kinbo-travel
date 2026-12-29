import { useEffect } from 'react';
import { Receipt, X } from 'lucide-react';
import { ExchangeRateMap, formatMoneyWithRates } from '../../lib/currencyRates';
import { AdminPaymentRecord } from '../../types/admin';
import { CurrencyCode } from '../../types/travel';
import { KinboLogo } from '../KinboLogo';

interface ReceiptModalProps {
  payment: AdminPaymentRecord | null;
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onClose: () => void;
}

export function ReceiptModal({
  payment,
  currency,
  rates,
  onClose,
}: ReceiptModalProps) {
  useEffect(() => {
    if (!payment) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [payment, onClose]);

  if (!payment) return null;

  const baseUSD =
    payment.discountPercent > 0
      ? payment.amountUSD / (1 - payment.discountPercent / 100)
      : payment.amountUSD;

  const dateFormatted = new Date(payment.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1911]/35 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-[32px] bg-white p-6 sm:p-8 shadow-[0_32px_70px_-24px_rgba(12,25,17,0.35)] animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close receipt"
          className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ECEBE0] text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-5">
          <KinboLogo size="sm" />
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FCF6B1] px-3 py-1 text-xs font-semibold text-[#0C1911]">
            <Receipt className="w-3 h-3" aria-hidden="true" />
            <span>{payment.mode === 'test' ? 'Test Mode' : 'Live Payment'}</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-[#DFECDF] px-3 py-1 text-xs font-semibold text-[#0C1911] capitalize">
            {payment.status}
          </span>
        </div>

        <h3
          id="receipt-modal-title"
          className="font-display font-extrabold text-2xl text-[#0C1911] tabular-nums"
        >
          {payment.id}
        </h3>
        <p className="text-xs text-[#4B5A50] mt-1">{dateFormatted}</p>

        <div className="mt-5 rounded-[24px] bg-[#F6F5EC] p-5 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Customer</span>
            <span className="font-semibold text-[#0C1911] truncate">
              {payment.userName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Email</span>
            <span className="font-medium text-[#0C1911] truncate">
              {payment.userEmail}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Package</span>
            <span className="font-semibold text-[#0C1911]">
              {payment.description}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Coins Added</span>
            <span className="font-bold text-[#0C1911] tabular-nums">
              +{new Intl.NumberFormat('en-US').format(payment.coins)} Coins
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Base Value</span>
            <span className="text-[#0C1911] tabular-nums">
              {formatMoneyWithRates(baseUSD, currency, rates)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Discount Applied</span>
            <span className="font-semibold text-[#0C1911] tabular-nums">
              {payment.discountPercent}%
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#4B5A50]">Gateway</span>
            <span className="font-medium text-[#0C1911]">{payment.gateway}</span>
          </div>

          <div className="pt-3 border-t border-[#0C1911]/[0.08] flex items-center justify-between gap-2">
            <span className="font-semibold text-[#0C1911]">Total Charged</span>
            <span className="font-display font-extrabold text-xl text-[#0C1911] tabular-nums">
              {formatMoneyWithRates(payment.amountUSD, currency, rates)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-[#0C1911] hover:bg-[#1a2f22] text-white text-sm font-semibold py-3 cursor-pointer transition-colors"
        >
          Close Receipt
        </button>
      </div>
    </div>
  );
}
