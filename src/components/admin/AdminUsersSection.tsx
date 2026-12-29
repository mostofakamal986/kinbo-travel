import { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Coins,
  Globe,
  Search,
  Shield,
} from 'lucide-react';
import { AdminUserRecord } from '../../types/admin';
import { EditCoinsDrawer } from './EditCoinsDrawer';

type UserStatusFilter = 'all' | 'verified' | 'pending' | 'banned';

interface AdminUsersSectionProps {
  users: AdminUserRecord[];
  onUpdateUserCoinsAndRole: (
    userId: string,
    nextCoins: number,
    nextRole: 'user' | 'admin'
  ) => void;
  onToggleBan: (userId: string) => void;
}

export function AdminUsersSection({
  users,
  onUpdateUserCoinsAndRole,
  onToggleBan,
}: AdminUsersSectionProps) {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>('all');
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);

  const countries = useMemo(() => {
    const unique = Array.from(new Set(users.map((u) => u.country))).sort();
    return ['All', ...unique];
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q);
      const matchesCountry =
        countryFilter === 'All' || u.country === countryFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'verified' && u.emailVerified && !u.isBanned) ||
        (statusFilter === 'pending' && !u.emailVerified && !u.isBanned) ||
        (statusFilter === 'banned' && u.isBanned);

      return matchesQuery && matchesCountry && matchesStatus;
    });
  }, [users, search, countryFilter, statusFilter]);

  const verifiedCount = users.filter((u) => u.emailVerified && !u.isBanned).length;
  const pendingCount = users.filter((u) => !u.emailVerified && !u.isBanned).length;
  const bannedCount = users.filter((u) => u.isBanned).length;

  return (
    <div className="space-y-6">
      {/* 3 Mini KPIs */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-[24px] bg-[#DFECDF] px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-[11px] sm:text-xs font-semibold text-[#4B5A50]">
            Verified
          </p>
          <p className="mt-1 font-display font-extrabold text-xl sm:text-2xl text-[#0C1911] tabular-nums">
            {verifiedCount}
          </p>
        </div>
        <div className="rounded-[24px] bg-[#FCF6B1] px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-[11px] sm:text-xs font-semibold text-[#4B5A50]">
            Pending
          </p>
          <p className="mt-1 font-display font-extrabold text-xl sm:text-2xl text-[#0C1911] tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-[24px] bg-[#ECEBE0] px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-[11px] sm:text-xs font-semibold text-[#4B5A50]">
            Banned
          </p>
          <p className="mt-1 font-display font-extrabold text-xl sm:text-2xl text-[#0C1911] tabular-nums">
            {bannedCount}
          </p>
        </div>
      </div>

      {/* Prominent Search + Country + Status Pills */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4B5A50]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, @username, email, or UID..."
              aria-label="Search users"
              className="w-full rounded-full bg-white pl-11 pr-5 py-3 text-sm text-[#0C1911] placeholder:text-[#4B5A50]/75 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] focus:outline-none focus:ring-2 focus:ring-[#BDD634]"
            />
          </div>

          <label className="relative inline-flex items-center rounded-full bg-white px-4 py-2.5 shadow-[0_8px_22px_-14px_rgba(12,25,17,0.14)] shrink-0">
            <Globe className="w-4 h-4 text-[#4B5A50] mr-2 shrink-0" aria-hidden="true" />
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter by country"
              className="bg-transparent text-sm font-semibold text-[#0C1911] focus:outline-none cursor-pointer pr-1"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Countries' : c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['all', 'verified', 'pending', 'banned'] as UserStatusFilter[]).map(
            (st) => {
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
            }
          )}
        </div>
      </div>

      {/* Airy Users Table */}
      <div className="rounded-[30px] bg-white p-4 sm:p-6 shadow-[0_16px_40px_-24px_rgba(12,25,17,0.14)] overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="text-xs font-semibold text-[#4B5A50] border-b border-[#0C1911]/[0.07]">
              <th className="pb-3 pr-3">User</th>
              <th className="pb-3 pr-3">Status</th>
              <th className="pb-3 pr-3">Country</th>
              <th className="pb-3 pr-3">Coins</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0C1911]/[0.05]">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-[#F6F5EC]/60 transition-colors">
                <td className="py-3.5 pr-3">
                  <div className="flex items-center gap-3">
                    <span className="h-10 w-10 rounded-full bg-[#DFECDF] font-display font-bold text-sm text-[#0C1911] inline-flex items-center justify-center shrink-0">
                      {u.fullName.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-[#0C1911] inline-flex items-center gap-1.5">
                        <span className="truncate">{u.fullName}</span>
                        {u.role === 'admin' && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0C1911] text-[#BDD634] px-2 py-0.5 text-[10px] font-bold">
                            <Shield className="w-2.5 h-2.5" />
                            Admin
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#4B5A50] truncate">
                        @{u.username} · {u.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 pr-3 whitespace-nowrap">
                  {u.isBanned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0C1911] text-white px-2.5 py-1 text-[11px] font-semibold">
                      <Ban className="w-3 h-3" /> Banned
                    </span>
                  ) : u.emailVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DFECDF] text-[#0C1911] px-2.5 py-1 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#FCF6B1] text-[#0C1911] px-2.5 py-1 text-[11px] font-semibold">
                      Pending
                    </span>
                  )}
                </td>

                <td className="py-3.5 pr-3 text-[#4B5A50] whitespace-nowrap">
                  {u.country}
                </td>

                <td className="py-3.5 pr-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 font-display font-bold text-[#0C1911] tabular-nums">
                    <Coins className="w-3.5 h-3.5 text-[#4B5A50]" />
                    {new Intl.NumberFormat('en-US').format(u.coins)}
                  </span>
                </td>

                <td className="py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingUser(u)}
                      className="rounded-full bg-[#DFECDF] hover:bg-[#BDD634] px-3.5 py-1.5 text-xs font-semibold text-[#0C1911] transition-colors cursor-pointer"
                    >
                      Edit Coins
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBan(u.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        u.isBanned
                          ? 'bg-[#BDD634] hover:bg-[#afc828] text-[#0C1911]'
                          : 'bg-[#ECEBE0] hover:bg-[#FCF6B1] text-[#0C1911]'
                      }`}
                    >
                      {u.isBanned ? 'Unban' : 'Ban'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="py-10 text-center text-sm text-[#4B5A50]"
                >
                  No users match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditCoinsDrawer
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onApply={(userId, nextCoins, nextRole) => {
          onUpdateUserCoinsAndRole(userId, nextCoins, nextRole);
          setEditingUser(null);
        }}
      />
    </div>
  );
}
