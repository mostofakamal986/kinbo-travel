import { GeneratedTrip } from './planner';
import { CurrencyCode } from './travel';

export type AdminSectionId =
  | 'overview'
  | 'users'
  | 'payments'
  | 'trips'
  | 'settings';

export type AdminPaymentStatus = 'completed' | 'pending' | 'failed' | 'refunded';

export interface AdminUserRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  country: string;
  coins: number;
  role: 'user' | 'admin';
  emailVerified: boolean;
  isBanned: boolean;
  createdAt: string;
}

export interface AdminPaymentRecord {
  id: string; // PAY-XXXXXX
  userId: string;
  userName: string;
  userEmail: string;
  coins: number;
  amountUSD: number;
  currency: CurrencyCode;
  discountPercent: number;
  description: string;
  mode: 'test' | 'live';
  status: AdminPaymentStatus;
  gateway: string;
  createdAt: string;
}

export interface AdminTripRecord {
  id: string;
  userName: string;
  userEmail: string;
  trip: GeneratedTrip;
}

export interface PlatformSettings {
  siteName: string;
  defaultOrigin: string;
  defaultCurrency: CurrencyCode;
  signupBonusCoins: number;
  tripCostCoins: number;
  starterPriceUSD: number;
  explorerPriceUSD: number;
  voyagerPriceUSD: number;
  customSliderEnabled: boolean;
  paymentMode: 'test' | 'live';
  stripeEnabled: boolean;
  stripePublicPlaceholder: string;
  sslcommerzEnabled: boolean;
  sslcommerzStorePlaceholder: string;
  razorpayEnabled: boolean;
  razorpayKeyPlaceholder: string;
  googleAuthEnabled: boolean;
  appleAuthEnabled: boolean;
  requireEmailVerification: boolean;
  primaryAdminIdentifier: string; // Intentionally blank until configured
  maintenanceMode: boolean;
}
