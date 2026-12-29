import { useMemo, useState } from 'react';
import { Download, Receipt, Search } from 'lucide-react';
import { ExchangeRateMap, formatMoneyWithRates } from '../../lib/currencyRates';
import { AdminPaymentRecord, AdminPaymentStatus } from '../../types/admin';
import { CurrencyCode } from '../../types/travel';
import { CurrencyDropdown } from '../CurrencyDropdown';
import { ReceiptModal } from './ReceiptModal';

type PaymentStatusFilter = 'all' | AdminPaymentStatus;
type DateRangeFilter = 'all' | '7d' | '30d';

interface AdminPaymentsSectionProps {
  payments: AdminPaymentRecord[];
  currency: CurrencyCode;
  rates: ExchangeRateMap;
  onCurrencyChange: (code: CurrencyCode) => void;
  onNotify: (msg: string) => void;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Protect spreadsheet users against formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AdminPaymentsSection({
  payments,
  currency,
  rates,
  onCurrencyChange,
  onNotify,
}: AdminPaymentsSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [receiptPayment, setReceiptPayment] =
    useState<AdminPaymentRecord | null>(null);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return payments.filter((p) => {
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.userName.toLowerCase().includes(q) ||
        p.userEmail.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;

      let matchesDate = true;
      if (dateRange !== 'all') {
        const diffDays =
          (now - new Date(p.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        matchesDate = dateRange === '7d' ? diffDays <= 7 : diffDays <= 30;
      }

      return matchesQuery && matchesStatus && matchesDate;
    });
  }, [payments, search, statusFilter, dateRange]);

  const handleExportCsv = () => {
    const headers = [
      'Payment ID',
      'User Name',
      'User Email',
      'Package',
      'Coins',
      `Amount (${currency})`,
      'Discount %',
      'Mode',
      'Status',
      'Date',
    ];
    const rows = filteredPayments.map((p) => [
      escapeCsvCell(p.id),
      escapeCsvCell(p.userName),
      escapeCsvCell(p.userEmail),
      escapeCsvCell(p.description),
      escapeCsvCell(p.coins),
      escapeCsvCell(formatMoneyWithRates(p.amountUSD, currency, rates)),
      escapeCsvCell(p.discountPercent),
      escapeCsvCell(p.mode),
      escapeCsvCell(p.status),
      escapeCsvCell(new Date(p.createdAt).toISOString().slice(0, 10)),
    ]);

    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kinbo-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${filteredPayments.length} payments to CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Search + Date + Currency + CSV Export */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name or Payment ID..."
            aria-label="Search payments"
            className="w-full rounded-full bg-white pl-11 pr-5 py-3 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            aria-label="Filter date range"
            className="rounded-full bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none cursor-pointer"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <CurrencyDropdown
            value={currency}
            rates={rates}
            onChange={onCurrencyChange}
            align="right"
            variant="compact"
            ariaLabel="Display currency"
          />

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#BDD634] hover:bg-[#afc828] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0C1911] shadow-[0_8px_20px_-10px_rgba(12,25,17,0.2)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>CSV Export</span>
          </button>
        </div>
      </div>

      {/* Status Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          ['all', 'completed', 'pending', 'failed', 'refunded'] as PaymentStatusFilter[]
        ).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0C1911] text-white'
                  : 'bg-white text-[#4B5A50] hover:text-[#0C1911]'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-[30px] bg-white p-4 sm:p-6 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)] overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr className="text-xs font-semibold text-[#4B5A50] border-b border-[#0C1911]/[0.07]">
              <th className="pb-3 pr-3">Payment ID</th>
              <th className="pb-3 pr-3">User</th>
              <th className="pb-3 pr-3">Coins</th>
              <th className="pb-3 pr-3">Amount</th>
              <th className="pb-3 pr-3">Mode</th>
              <th className="pb-3 pr-3">Status</th>
              <th className="pb-3 text-right">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0C1911]/[0.05]">
            {filteredPayments.map((p) => (
              <tr key={p.id} className="hover:bg-[#F6F5EC]/60 transition-colors">
                <td className="py-3.5 pr-3 font-display font-bold text-[#0C1911] tabular-nums whitespace-nowrap">
                  {p.id}
                </td>
                <td className="py-3.5 pr-3">
                  <p className="font-semibold text-[#0C1911]">{p.userName}</p>
                  <p className="text-xs text-[#4B5A50]">{p.userEmail}</p>
                </td>
                <td className="py-3.5 pr-3 font-semibold text-[#0C1911] tabular-nums whitespace-nowrap">
                  +{new Intl.NumberFormat('en-US').format(p.coins)}
                </td>
                <td className="py-3.5 pr-3 font-display font-bold text-[#0C1911] tabular-nums whitespace-nowrap">
                  {formatMoneyWithRates(p.amountUSD, currency, rates)}
                </td>
                <td className="py-3.5 pr-3 whitespace-nowrap">
                  <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C1911]">
                    Test Mode
                  </span>
                </td>
                <td className="py-3.5 pr-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      p.status === 'completed'
                        ? 'bg-[#DFECDF] text-[#0C1911]'
                        : p.status === 'pending'
                        ? 'bg-[#FCF6B1] text-[#0C1911]'
                        : p.status === 'failed'
                        ? 'bg-[#0C1911] text-white'
                        : 'bg-[#ECEBE0] text-[#0C1911]'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="py-3.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setReceiptPayment(p)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#ECEBE0] hover:bg-[#DFECDF] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] transition-colors cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Receipt</span>
                  </button>
                </td>
              </tr>
            ))}

            {filteredPayments.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-10 text-center text-sm text-[#4B5A50]"
                >
                  No payments match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ReceiptModal
        payment={receiptPayment}
        currency={currency}
        rates={rates}
        onClose={() => setReceiptPayment(null)}
      />
    </div>
  );
}
