import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AuthActionResult,
  AuthUser,
  CoinTransaction,
  SignInInput,
  SignUpInput,
  UpdateProfileInput,
} from '../types/auth';
import { CurrencyCode } from '../types/travel';

const DEMO_SESSION_KEY = 'kinbo_travel_demo_session_v1';
const DEMO_USERS_KEY = 'kinbo_travel_demo_profiles_v1';
const TRANSACTIONS_KEY = 'kinbo_travel_transactions_v1';
const COIN_CACHE_PREFIX = 'kinbo_travel_coin_cache_v1_';

interface StoredDemoProfile extends AuthUser {}

interface CoinCacheEntry {
  coins: number;
  pendingSync: boolean;
  updatedAt: string;
}

function readCoinCache(userId: string): CoinCacheEntry | null {
  try {
    const raw = window.localStorage.getItem(`${COIN_CACHE_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CoinCacheEntry>;
    if (typeof parsed.coins !== 'number' || !Number.isFinite(parsed.coins) || parsed.coins < 0) {
      return null;
    }
    return {
      coins: Math.floor(parsed.coins),
      pendingSync: Boolean(parsed.pendingSync),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function writeCoinCache(userId: string, coins: number, pendingSync: boolean) {
  try {
    const entry: CoinCacheEntry = {
      coins: Math.max(0, Math.floor(coins)),
      pendingSync,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(`${COIN_CACHE_PREFIX}${userId}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

function isMissingRpcError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === 'PGRST202' ||
    err.code === '42883' ||
    msg.includes('could not find the function') ||
    msg.includes('does not exist')
  );
}

function emitGlobalToast(message: string) {
  try {
    window.dispatchEvent(new CustomEvent('kinbo:toast', { detail: message }));
  } catch {
    // Ignore event dispatch errors
  }
}

function readTransactions(): CoinTransaction[] {
  try {
    const raw = window.localStorage.getItem(TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CoinTransaction[]) : [];
  } catch {
    return [];
  }
}

function saveTransactions(list: CoinTransaction[]) {
  try {
    window.localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

function generatePaymentId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PAY-${code}`;
}

function readDemoProfiles(): StoredDemoProfile[] {
  try {
    const raw = window.localStorage.getItem(DEMO_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as StoredDemoProfile[]) : [];
  } catch {
    return [];
  }
}

function saveDemoProfiles(profiles: StoredDemoProfile[]) {
  try {
    window.localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

function readDemoSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function writeDemoSession(user: AuthUser | null) {
  try {
    if (user) {
      window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function upsertDemoProfile(profile: StoredDemoProfile) {
  const existing = readDemoProfiles();
  const idx = existing.findIndex(
    (p) => p.id === profile.id || p.email.toLowerCase() === profile.email.toLowerCase()
  );
  const next =
    idx >= 0
      ? existing.map((p, i) => (i === idx ? profile : p))
      : [...existing, profile];
  saveDemoProfiles(next);
  writeDemoSession(profile);
}

function mapSupabaseUser(sbUser: SupabaseUser): AuthUser {
  const meta = (sbUser.user_metadata || {}) as Record<string, unknown>;
  const email = sbUser.email || '';
  const fallbackName = email.split('@')[0] || 'Traveler';
  const fullName =
    (meta.full_name as string) || (meta.name as string) || fallbackName;
  const username =
    (meta.username as string) ||
    fallbackName.toLowerCase().replace(/[^a-z0-9_]/g, '');
  const country = (meta.country as string) || 'Bangladesh';
  const provider =
    sbUser.app_metadata?.provider === 'google' ? 'google' : 'email';

  return {
    id: sbUser.id,
    fullName,
    username,
    email,
    country,
    role: 'user',
    isBanned: false,
    emailVerified: Boolean(sbUser.email_confirmed_at),
    coins: 150,
    provider,
    createdAt: sbUser.created_at || new Date().toISOString(),
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isDemoMode: boolean;
  transactions: CoinTransaction[];
  signUp: (input: SignUpInput) => Promise<AuthActionResult>;
  signIn: (input: SignInInput) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshVerificationStatus: () => Promise<AuthActionResult>;
  deductCoins: (amount: number) => AuthActionResult;
  purchaseCoins: (input: {
    coins: number;
    amountUSD: number;
    amountFormatted: string;
    currency: CurrencyCode;
    description: string;
  }) => AuthActionResult & { transaction?: CoinTransaction };
  updateProfile: (input: UpdateProfileInput) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [allTransactions, setAllTransactions] = useState<CoinTransaction[]>(() =>
    readTransactions()
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const session = readDemoSession();
      if (session) {
        const stored = readDemoProfiles().find(
          (p) => p.id === session.id || p.email.toLowerCase() === session.email.toLowerCase()
        );
        const hydrated = stored ?? session;
        upsertDemoProfile(hydrated);
        setUser(hydrated);
      } else {
        setUser(null);
      }
      setLoading(false);
      return;
    }

    const sb = supabase;
    let active = true;

    const syncProfile = async (sbUser: SupabaseUser) => {
      const base = mapSupabaseUser(sbUser);
      try {
        const [{ data: profile }, { data: paymentRows }] = await Promise.all([
          sb
            .from('profiles')
            .select('role, is_banned, coin_balance, preferred_currency, country, full_name, username')
            .eq('id', sbUser.id)
            .maybeSingle(),
          sb
            .from('payments')
            .select('id, user_id, coins_added, amount_usd, currency, amount_display, description, mode, status, created_at')
            .eq('user_id', sbUser.id)
            .order('created_at', { ascending: false }),
        ]);

        if (!active) return;

        if (Array.isArray(paymentRows) && paymentRows.length > 0) {
          const remoteTx: CoinTransaction[] = paymentRows.map((row) => ({
            id: String(row.id),
            userId: String(row.user_id),
            coins: Number(row.coins_added) || 0,
            amountUSD: Number(row.amount_usd) || 0,
            amountFormatted: String(row.amount_display || `$${row.amount_usd}`),
            currency: (row.currency as CurrencyCode) || 'USD',
            description: String(row.description || 'Coin pack purchase'),
            mode: row.mode === 'live' ? 'live' : 'test',
            status:
              row.status === 'pending' ||
              row.status === 'failed' ||
              row.status === 'refunded'
                ? row.status
                : 'completed',
            createdAt: String(row.created_at || new Date().toISOString()),
          }));
          setAllTransactions((prev) => {
            const seen = new Set(remoteTx.map((t) => t.id));
            const merged = [...remoteTx, ...prev.filter((t) => !seen.has(t.id))];
            saveTransactions(merged);
            return merged;
          });
        }

        const cached = readCoinCache(sbUser.id);
        const dbCoins =
          profile && typeof profile.coin_balance === 'number'
            ? profile.coin_balance
            : base.coins;
        // Preserve locally spent/credited coins if Supabase RPC hasn't synced yet
        const resolvedCoins =
          cached && cached.pendingSync ? cached.coins : dbCoins;
        if (!cached || !cached.pendingSync) {
          writeCoinCache(sbUser.id, dbCoins, false);
        }

        if (profile) {
          setUser({
            ...base,
            fullName: (profile.full_name as string) || base.fullName,
            username: (profile.username as string) || base.username,
            country: (profile.country as string) || base.country,
            defaultCurrency:
              (profile.preferred_currency as CurrencyCode) || base.defaultCurrency,
            coins: resolvedCoins,
            role: profile.role === 'admin' ? 'admin' : 'user',
            isBanned: Boolean(profile.is_banned),
          });
        } else {
          setUser({ ...base, coins: resolvedCoins });
        }
      } catch {
        if (!active) return;
        const cached = readCoinCache(sbUser.id);
        setUser(cached ? { ...base, coins: cached.coins } : base);
      }
      setLoading(false);
    };

    sb.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        if (data.user) {
          void syncProfile(data.user);
        } else {
          setUser(null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setLoading(false);
      });

    const { data: listener } = sb.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        if (session?.user) {
          void syncProfile(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (input: SignUpInput): Promise<AuthActionResult> => {
    const email = input.email.trim().toLowerCase();
    const fullName = input.fullName.trim();
    const username = input.username.trim().toLowerCase().replace(/^@/, '');

    if (!isSupabaseConfigured || !supabase) {
      await new Promise((resolve) => window.setTimeout(resolve, 420));

      const profiles = readDemoProfiles();
      const existingByEmail = profiles.find((p) => p.email === email);
      if (existingByEmail) {
        return {
          ok: false,
          error: 'An account with this email already exists. Try signing in instead.',
        };
      }

      const newUser: AuthUser = {
        id: `demo_${Date.now().toString(36)}`,
        fullName,
        username,
        email,
        country: input.country,
        emailVerified: false,
        coins: 150,
        provider: 'email',
        createdAt: new Date().toISOString(),
      };

      saveDemoProfiles([...profiles, newUser]);
      writeDemoSession(newUser);
      setUser(newUser);

      return { ok: true, needsEmailConfirmation: true };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
          username,
          country: input.country,
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user) {
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      return { ok: true, needsEmailConfirmation: !mapped.emailVerified };
    }

    return {
      ok: true,
      needsEmailConfirmation: true,
    };
  }, []);

  const signIn = useCallback(async (input: SignInInput): Promise<AuthActionResult> => {
    const email = input.email.trim().toLowerCase();

    if (!isSupabaseConfigured || !supabase) {
      await new Promise((resolve) => window.setTimeout(resolve, 380));

      const profiles = readDemoProfiles();
      const found = profiles.find((p) => p.email === email);

      if (!found) {
        // In demo mode, allow quick sign-in by creating a lightweight demo profile
        // so reviewers can test effortlessly without memorizing credentials.
        const fallbackName = email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase());

        const demoUser: AuthUser = {
          id: `demo_${Date.now().toString(36)}`,
          fullName: fallbackName || 'Traveler',
          username: email.split('@')[0].replace(/[^a-z0-9_]/g, '') || 'traveler',
          email,
          country: 'Bangladesh',
          emailVerified: true,
          coins: 150,
          provider: 'email',
          createdAt: new Date().toISOString(),
        };
        saveDemoProfiles([...profiles, demoUser]);
        writeDemoSession(demoUser);
        setUser(demoUser);
        return { ok: true, needsEmailConfirmation: false };
      }

      writeDemoSession(found);
      setUser(found);
      return { ok: true, needsEmailConfirmation: !found.emailVerified };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: input.password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user) {
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      return { ok: true, needsEmailConfirmation: !mapped.emailVerified };
    }

    return { ok: true };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    if (!isSupabaseConfigured || !supabase) {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      const existing = readDemoProfiles().find(
        (p) => p.id === 'demo_google_traveler'
      );
      const googleUser: AuthUser = existing ?? {
        id: 'demo_google_traveler',
        fullName: 'Amina Rahman',
        username: 'amina_travels',
        email: 'amina.rahman@example.com',
        country: 'Bangladesh',
        emailVerified: true,
        coins: 150,
        provider: 'google',
        createdAt: new Date().toISOString(),
      };
      upsertDemoProfile(googleUser);
      setUser(googleUser);
      return { ok: true, needsEmailConfirmation: false };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const sendPasswordReset = useCallback(
    async (emailInput: string): Promise<AuthActionResult> => {
      const email = emailInput.trim().toLowerCase();
      if (!isSupabaseConfigured || !supabase) {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        return {
          ok: true,
          message: `Demo mode: A password reset link would be sent to ${email}.`,
        };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return {
        ok: true,
        message: `We've sent a password reset link to ${email}.`,
      };
    },
    []
  );

  const resendVerificationEmail = useCallback(async (): Promise<AuthActionResult> => {
    if (!user) {
      return { ok: false, error: 'No active account found.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      await new Promise((resolve) => window.setTimeout(resolve, 320));
      return {
        ok: true,
        message: `A fresh verification link has been sent to ${user.email}.`,
      };
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return {
      ok: true,
      message: `A fresh verification link has been sent to ${user.email}.`,
    };
  }, [user]);

  const refreshVerificationStatus = useCallback(async (): Promise<AuthActionResult> => {
    if (!user) {
      return { ok: false, error: 'No active account found.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      await new Promise((resolve) => window.setTimeout(resolve, 380));
      const confirmed: AuthUser = { ...user, emailVerified: true };
      upsertDemoProfile(confirmed);
      setUser(confirmed);
      return {
        ok: true,
        message: 'Email confirmed! Your 150 free coins are ready.',
      };
    }

    await supabase.auth.refreshSession();
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      return { ok: false, error: error.message };
    }

    if (data.user) {
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      if (mapped.emailVerified) {
        return {
          ok: true,
          message: 'Email confirmed! Your 150 free coins are ready.',
        };
      }
      return {
        ok: false,
        error:
          'We have not detected confirmation yet. Please click the link inside your inbox and try again.',
      };
    }

    return { ok: false, error: 'Could not refresh verification status.' };
  }, [user]);

  const deductCoins = useCallback(
    (amount: number): AuthActionResult => {
      if (!user) {
        return { ok: false, error: 'Please sign in to generate a trip.' };
      }
      if (!user.emailVerified) {
        return {
          ok: false,
          error: 'Please confirm your email address first to unlock trip planning.',
        };
      }
      if (user.coins < amount) {
        return {
          ok: false,
          error: `You need ${amount} coins to generate this trip. Current balance: ${user.coins} coins.`,
        };
      }

      const previousCoins = user.coins;
      const nextCoins = Math.max(0, user.coins - amount);
      const updated: AuthUser = { ...user, coins: nextCoins };
      if (!isSupabaseConfigured || !supabase) {
        upsertDemoProfile(updated);
      } else {
        writeCoinCache(user.id, nextCoins, true);
        const sb = supabase;
        void sb
          .rpc('spend_coins', { p_amount: amount })
          .then(({ data, error }) => {
            if (error) {
              if (isMissingRpcError(error)) {
                return;
              }
              writeCoinCache(user.id, previousCoins, false);
              setUser((curr) =>
                curr && curr.id === user.id
                  ? { ...curr, coins: previousCoins }
                  : curr
              );
              emitGlobalToast(error.message || 'Could not update coin balance.');
              return;
            }
            if (typeof data === 'number' && Number.isFinite(data)) {
              writeCoinCache(user.id, data, false);
              setUser((curr) =>
                curr && curr.id === user.id ? { ...curr, coins: data } : curr
              );
            }
          });
      }
      setUser(updated);
      return { ok: true };
    },
    [user]
  );

  const purchaseCoins = useCallback(
    (input: {
      coins: number;
      amountUSD: number;
      amountFormatted: string;
      currency: CurrencyCode;
      description: string;
    }): AuthActionResult & { transaction?: CoinTransaction } => {
      if (!user) {
        return { ok: false, error: 'Please sign in to purchase coins.' };
      }
      if (!user.emailVerified) {
        return {
          ok: false,
          error:
            'Please confirm your email address before purchasing coin packs.',
        };
      }

      const transaction: CoinTransaction = {
        id: generatePaymentId(),
        userId: user.id,
        coins: input.coins,
        amountUSD: input.amountUSD,
        amountFormatted: input.amountFormatted,
        currency: input.currency,
        description: input.description,
        mode: 'test',
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      const nextTxList = [transaction, ...allTransactions];
      saveTransactions(nextTxList);
      setAllTransactions(nextTxList);

      const previousCoins = user.coins;
      const nextCoins = user.coins + input.coins;
      const updated: AuthUser = {
        ...user,
        coins: nextCoins,
      };
      if (!isSupabaseConfigured || !supabase) {
        upsertDemoProfile(updated);
      } else {
        writeCoinCache(user.id, nextCoins, true);
        const discountPercent =
          input.coins >= 2000
            ? 35
            : input.coins >= 1000
            ? 28
            : input.coins >= 500
            ? 20
            : input.coins >= 200
            ? 10
            : 0;
        const sb = supabase;
        void sb
          .rpc('credit_test_coins', {
            p_amount: input.coins,
            p_payment_id: transaction.id,
            p_amount_usd: input.amountUSD,
            p_currency: input.currency,
            p_amount_display: input.amountFormatted,
            p_discount_percent: discountPercent,
            p_description: input.description,
          })
          .then(async ({ data, error }) => {
            if (error) {
              if (isMissingRpcError(error)) {
                // Still attempt recording the test payment row under payments_insert_own_test RLS
                await sb.from('payments').insert({
                  id: transaction.id,
                  user_id: user.id,
                  coins_added: input.coins,
                  amount_usd: input.amountUSD,
                  currency: input.currency,
                  amount_display: input.amountFormatted,
                  discount_percent: discountPercent,
                  description: input.description,
                  mode: 'test',
                  status: 'completed',
                  gateway: 'test',
                });
                return;
              }
              writeCoinCache(user.id, previousCoins, false);
              setUser((curr) =>
                curr && curr.id === user.id
                  ? { ...curr, coins: previousCoins }
                  : curr
              );
              emitGlobalToast(error.message || 'Could not credit test coins.');
              return;
            }
            if (typeof data === 'number' && Number.isFinite(data)) {
              writeCoinCache(user.id, data, false);
              setUser((curr) =>
                curr && curr.id === user.id ? { ...curr, coins: data } : curr
              );
            }
          });
      }
      setUser(updated);

      return {
        ok: true,
        transaction,
        message: `${transaction.id} completed! +${new Intl.NumberFormat(
          'en-US'
        ).format(input.coins)} coins added.`,
      };
    },
    [allTransactions, user]
  );

  const updateProfile = useCallback(
    async (input: UpdateProfileInput): Promise<AuthActionResult> => {
      if (!user) {
        return { ok: false, error: 'Please sign in first.' };
      }
      const cleanName = input.fullName.trim();
      const cleanUsername = input.username.trim().toLowerCase().replace(/^@/, '');
      if (cleanName.length < 2) {
        return { ok: false, error: 'Full name must be at least 2 characters.' };
      }
      if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
        return {
          ok: false,
          error:
            'Username should be 3–24 characters using letters, numbers, or underscores.',
        };
      }

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.updateUser({
          data: {
            full_name: cleanName,
            username: cleanUsername,
            country: input.country,
            default_currency: input.defaultCurrency,
          },
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        await supabase
          .from('profiles')
          .update({
            full_name: cleanName,
            username: cleanUsername,
            country: input.country,
            preferred_currency: input.defaultCurrency || 'USD',
          })
          .eq('id', user.id);
      }

      const updated: AuthUser = {
        ...user,
        fullName: cleanName,
        username: cleanUsername,
        country: input.country,
        defaultCurrency: input.defaultCurrency,
      };

      if (!isSupabaseConfigured || !supabase) {
        upsertDemoProfile(updated);
      }
      setUser(updated);
      return { ok: true, message: 'Profile settings saved.' };
    },
    [user]
  );

  const userTransactions = user
    ? allTransactions.filter((t) => t.userId === user.id)
    : [];

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    writeDemoSession(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isSupabaseConfigured,
        transactions: userTransactions,
        signUp,
        signIn,
        signInWithGoogle,
        sendPasswordReset,
        resendVerificationEmail,
        refreshVerificationStatus,
        deductCoins,
        purchaseCoins,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
