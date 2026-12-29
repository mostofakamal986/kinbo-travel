import { CurrencyCode } from './travel';

export interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  country: string;
  defaultCurrency?: CurrencyCode;
  role?: 'user' | 'admin';
  isBanned?: boolean;
  emailVerified: boolean;
  coins: number;
  provider: 'email' | 'google';
  createdAt: string;
}

export interface CoinTransaction {
  id: string; // e.g., PAY-8K4M29
  userId: string;
  coins: number;
  amountUSD: number;
  amountFormatted: string;
  currency: CurrencyCode;
  description: string;
  mode: 'test' | 'live';
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export interface UpdateProfileInput {
  fullName: string;
  username: string;
  country: string;
  defaultCurrency: CurrencyCode;
}

export type AuthFormMode = 'signup' | 'signin' | 'forgot';

export interface SignUpInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
  country: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
  message?: string;
}
