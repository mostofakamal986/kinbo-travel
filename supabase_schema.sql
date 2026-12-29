-- ============================================================================
-- Kinbo Travel — Complete Supabase Schema & Strict Row Level Security (RLS)
-- Copy and paste this entire script into the Supabase SQL Editor and click Run.
-- Safe to re-run (idempotent) and safely backfills already-existing auth users.
-- ============================================================================

-- 1. EXTENSIONS
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABLES
-- ----------------------------------------------------------------------------

-- 2.1 profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT '',
  username text NOT NULL UNIQUE,
  country text NOT NULL DEFAULT 'Bangladesh',
  preferred_currency text NOT NULL DEFAULT 'USD',
  coin_balance integer NOT NULL DEFAULT 150 CHECK (coin_balance >= 0),
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  email_verified boolean NOT NULL DEFAULT false,
  is_banned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (lower(email));
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);

-- 2.2 trips
CREATE TABLE IF NOT EXISTS public.trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title text NOT NULL,
  scope text NOT NULL DEFAULT 'international' CHECK (scope IN ('international', 'domestic')),
  direction text NOT NULL DEFAULT 'round-trip' CHECK (direction IN ('round-trip', 'one-way')),
  from_city text NOT NULL,
  from_code text NOT NULL,
  to_city text NOT NULL,
  to_code text NOT NULL,
  start_date date NOT NULL,
  duration_days integer NOT NULL CHECK (duration_days >= 1 AND duration_days <= 30),
  travelers integer NOT NULL DEFAULT 1 CHECK (travelers >= 1 AND travelers <= 12),
  budget_level text NOT NULL DEFAULT 'Moderate' CHECK (budget_level IN ('Budget', 'Moderate', 'Luxury')),
  estimated_total_usd numeric(12, 2) NOT NULL DEFAULT 0 CHECK (estimated_total_usd >= 0),
  hero_image_url text NOT NULL DEFAULT '',
  itinerary_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trips_user_id ON public.trips (user_id);
CREATE INDEX IF NOT EXISTS idx_trips_created_at ON public.trips (created_at DESC);

-- 2.3 payments
CREATE TABLE IF NOT EXISTS public.payments (
  id text PRIMARY KEY, -- e.g. PAY-8K4M29
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  coins_added integer NOT NULL CHECK (coins_added > 0),
  amount_usd numeric(10, 2) NOT NULL CHECK (amount_usd >= 0),
  currency text NOT NULL DEFAULT 'USD',
  amount_display text NOT NULL,
  discount_percent integer NOT NULL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  description text NOT NULL DEFAULT '',
  mode text NOT NULL DEFAULT 'test' CHECK (mode IN ('test', 'live')),
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed', 'refunded')),
  gateway text NOT NULL DEFAULT 'test',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments (user_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payments (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments (status);

-- 2.4 platform_settings (single-row configuration table; NO secret keys stored)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name text NOT NULL DEFAULT 'Kinbo Travel',
  default_origin text NOT NULL DEFAULT 'India',
  default_currency text NOT NULL DEFAULT 'USD',
  signup_bonus_coins integer NOT NULL DEFAULT 150 CHECK (signup_bonus_coins >= 0),
  trip_cost_coins integer NOT NULL DEFAULT 50 CHECK (trip_cost_coins >= 0),
  starter_price_usd numeric(10, 2) NOT NULL DEFAULT 1.00 CHECK (starter_price_usd >= 0),
  explorer_price_usd numeric(10, 2) NOT NULL DEFAULT 8.00 CHECK (explorer_price_usd >= 0),
  voyager_price_usd numeric(10, 2) NOT NULL DEFAULT 26.00 CHECK (voyager_price_usd >= 0),
  custom_slider_enabled boolean NOT NULL DEFAULT true,
  payment_mode text NOT NULL DEFAULT 'test' CHECK (payment_mode IN ('test', 'live')),
  stripe_enabled boolean NOT NULL DEFAULT false,
  sslcommerz_enabled boolean NOT NULL DEFAULT false,
  razorpay_enabled boolean NOT NULL DEFAULT false,
  google_auth_enabled boolean NOT NULL DEFAULT true,
  apple_auth_enabled boolean NOT NULL DEFAULT false,
  require_email_verification boolean NOT NULL DEFAULT true,
  primary_admin_identifier text NOT NULL DEFAULT '',
  maintenance_mode boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.platform_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 2.5 destination_images (server-side Unsplash URL cache — avoids duplicate API calls)
CREATE TABLE IF NOT EXISTS public.destination_images (
  cache_key text PRIMARY KEY,
  query text NOT NULL,
  orientation text NOT NULL DEFAULT 'landscape' CHECK (orientation IN ('landscape', 'portrait', 'squarish')),
  image_url text NOT NULL,
  thumb_url text NOT NULL,
  alt_description text NOT NULL DEFAULT '',
  photographer_name text NOT NULL DEFAULT '',
  photographer_url text NOT NULL DEFAULT '',
  unsplash_photo_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_destination_images_query ON public.destination_images (lower(query));

-- 3. HELPER FUNCTIONS & TRIGGERS
-- ----------------------------------------------------------------------------

-- Security-definer helper to avoid recursive RLS lookups on public.profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_banned = false
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- Automatically create a profiles row with 150 free coins on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username text;
  candidate_username text;
  suffix text;
  normalized_email text;
BEGIN
  normalized_email := lower(coalesce(NEW.email, ''));
  base_username := regexp_replace(
    lower(coalesce(NEW.raw_user_meta_data ->> 'username', split_part(normalized_email, '@', 1))),
    '[^a-z0-9_]',
    '',
    'g'
  );
  IF length(base_username) < 3 THEN
    base_username := 'traveler';
  END IF;

  suffix := substr(replace(NEW.id::text, '-', ''), 1, 6);
  candidate_username := base_username;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = candidate_username) THEN
    candidate_username := base_username || '_' || suffix;
  END IF;

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    username,
    country,
    preferred_currency,
    coin_balance,
    role,
    email_verified,
    is_banned
  )
  VALUES (
    NEW.id,
    normalized_email,
    coalesce(
      nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(NEW.raw_user_meta_data ->> 'name'), ''),
      split_part(normalized_email, '@', 1)
    ),
    candidate_username,
    coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'country'), ''), 'Bangladesh'),
    coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'default_currency'), ''), 'USD'),
    150,
    'user', -- Always force lowest-privilege role on signup
    (NEW.email_confirmed_at IS NOT NULL),
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Sync email_verified status when user confirms email in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_user_email_verified()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS DISTINCT FROM OLD.email_confirmed_at THEN
    UPDATE public.profiles
    SET email_verified = (NEW.email_confirmed_at IS NOT NULL)
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_email_verified();

-- Defense-in-depth: block non-admins from changing role, coin_balance, email_verified, or is_banned
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.coin_balance IS DISTINCT FROM OLD.coin_balance
       OR NEW.is_banned IS DISTINCT FROM OLD.is_banned
       OR NEW.email_verified IS DISTINCT FROM OLD.email_verified THEN
      RAISE EXCEPTION 'Insufficient privileges to modify protected profile fields.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- Keep platform_settings.updated_at fresh on updates
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_platform_settings_updated_at ON public.platform_settings;
CREATE TRIGGER trg_platform_settings_updated_at
  BEFORE UPDATE ON public.platform_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 4. BACKFILL ALREADY-EXISTING USERS IN auth.users (SAFE & IDEMPOTENT)
-- ----------------------------------------------------------------------------
-- Ensures any account registered before running this script receives a profiles
-- row with 150 free coins and a unique username without duplicating rows.
INSERT INTO public.profiles (
  id,
  email,
  full_name,
  username,
  country,
  preferred_currency,
  coin_balance,
  role,
  email_verified,
  is_banned
)
SELECT
  u.id,
  lower(u.email),
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(u.raw_user_meta_data ->> 'name'), ''),
    split_part(lower(u.email), '@', 1)
  ),
  CASE
    WHEN u.rn = 1 AND NOT EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.username = u.base_username
    ) THEN u.base_username
    ELSE u.base_username || '_' || substr(replace(u.id::text, '-', ''), 1, 6)
  END,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'country'), ''), 'Bangladesh'),
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'default_currency'), ''), 'USD'),
  150,
  'user',
  (u.email_confirmed_at IS NOT NULL),
  false
FROM (
  SELECT
    au.*,
    CASE
      WHEN length(
        regexp_replace(
          lower(coalesce(au.raw_user_meta_data ->> 'username', split_part(au.email, '@', 1))),
          '[^a-z0-9_]',
          '',
          'g'
        )
      ) < 3 THEN 'traveler'
      ELSE regexp_replace(
        lower(coalesce(au.raw_user_meta_data ->> 'username', split_part(au.email, '@', 1))),
        '[^a-z0-9_]',
        '',
        'g'
      )
    END AS base_username,
    row_number() OVER (
      PARTITION BY
        CASE
          WHEN length(
            regexp_replace(
              lower(coalesce(au.raw_user_meta_data ->> 'username', split_part(au.email, '@', 1))),
              '[^a-z0-9_]',
              '',
              'g'
            )
          ) < 3 THEN 'traveler'
          ELSE regexp_replace(
            lower(coalesce(au.raw_user_meta_data ->> 'username', split_part(au.email, '@', 1))),
            '[^a-z0-9_]',
            '',
            'g'
          )
        END
      ORDER BY au.created_at ASC, au.id ASC
    ) AS rn
  FROM auth.users au
  WHERE au.email IS NOT NULL
) u
ON CONFLICT DO NOTHING;

-- 5. ROW LEVEL SECURITY (ENABLED ON EVERY TABLE)
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destination_images ENABLE ROW LEVEL SECURITY;

-- 5.1 profiles policies
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_safe_fields" ON public.profiles;
CREATE POLICY "profiles_update_own_safe_fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND coin_balance = (SELECT p.coin_balance FROM public.profiles p WHERE p.id = auth.uid())
    AND is_banned = (SELECT p.is_banned FROM public.profiles p WHERE p.id = auth.uid())
    AND email_verified = (SELECT p.email_verified FROM public.profiles p WHERE p.id = auth.uid())
  );

DROP POLICY IF EXISTS "profiles_admin_update_all" ON public.profiles;
CREATE POLICY "profiles_admin_update_all"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_delete_all" ON public.profiles;
CREATE POLICY "profiles_admin_delete_all"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- 5.2 trips policies
DROP POLICY IF EXISTS "trips_select_own_or_admin" ON public.trips;
CREATE POLICY "trips_select_own_or_admin"
  ON public.trips FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "trips_insert_own_or_admin" ON public.trips;
CREATE POLICY "trips_insert_own_or_admin"
  ON public.trips FOR INSERT
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "trips_update_own_or_admin" ON public.trips;
CREATE POLICY "trips_update_own_or_admin"
  ON public.trips FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "trips_delete_own_or_admin" ON public.trips;
CREATE POLICY "trips_delete_own_or_admin"
  ON public.trips FOR DELETE
  USING (auth.uid() = user_id OR public.is_admin());

-- 5.3 payments policies
DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "payments_insert_own_test" ON public.payments;
CREATE POLICY "payments_insert_own_test"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = user_id AND mode = 'test');

DROP POLICY IF EXISTS "payments_admin_insert_all" ON public.payments;
CREATE POLICY "payments_admin_insert_all"
  ON public.payments FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_admin_update_all" ON public.payments;
CREATE POLICY "payments_admin_update_all"
  ON public.payments FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_admin_delete_all" ON public.payments;
CREATE POLICY "payments_admin_delete_all"
  ON public.payments FOR DELETE
  USING (public.is_admin());

-- 5.4 platform_settings policies
DROP POLICY IF EXISTS "platform_settings_read_all" ON public.platform_settings;
CREATE POLICY "platform_settings_read_all"
  ON public.platform_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "platform_settings_admin_insert" ON public.platform_settings;
CREATE POLICY "platform_settings_admin_insert"
  ON public.platform_settings FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "platform_settings_admin_update" ON public.platform_settings;
CREATE POLICY "platform_settings_admin_update"
  ON public.platform_settings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "platform_settings_admin_delete" ON public.platform_settings;
CREATE POLICY "platform_settings_admin_delete"
  ON public.platform_settings FOR DELETE
  USING (public.is_admin());

-- 5.5 destination_images policies (public read, server service role or admin write)
DROP POLICY IF EXISTS "destination_images_read_all" ON public.destination_images;
CREATE POLICY "destination_images_read_all"
  ON public.destination_images FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "destination_images_admin_insert" ON public.destination_images;
CREATE POLICY "destination_images_admin_insert"
  ON public.destination_images FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "destination_images_admin_update" ON public.destination_images;
CREATE POLICY "destination_images_admin_update"
  ON public.destination_images FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "destination_images_admin_delete" ON public.destination_images;
CREATE POLICY "destination_images_admin_delete"
  ON public.destination_images FOR DELETE
  USING (public.is_admin());

-- 5.6 Safe atomic coin RPCs (required because direct profile coin edits are blocked by RLS)
CREATE OR REPLACE FUNCTION public.spend_coins(p_amount integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_new_balance integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to spend coins.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 5000 THEN
    RAISE EXCEPTION 'Invalid coin amount.';
  END IF;

  UPDATE public.profiles
  SET coin_balance = coin_balance - p_amount
  WHERE id = v_user_id
    AND is_banned = false
    AND email_verified = true
    AND coin_balance >= p_amount
  RETURNING coin_balance INTO v_new_balance;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient coins, unverified email, or restricted account.';
  END IF;

  RETURN v_new_balance;
END;
$$;

REVOKE ALL ON FUNCTION public.spend_coins(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.spend_coins(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.credit_test_coins(
  p_amount integer,
  p_payment_id text,
  p_amount_usd numeric,
  p_currency text,
  p_amount_display text,
  p_discount_percent integer,
  p_description text
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_payment_mode text;
  v_inserted_id text;
  v_new_balance integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to add test coins.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_amount > 10000 THEN
    RAISE EXCEPTION 'Invalid coin pack amount.';
  END IF;
  IF p_payment_id IS NULL OR length(trim(p_payment_id)) < 4 OR length(trim(p_payment_id)) > 64 THEN
    RAISE EXCEPTION 'Invalid payment identifier.';
  END IF;
  IF p_amount_usd IS NULL OR p_amount_usd < 0 THEN
    RAISE EXCEPTION 'Invalid payment amount.';
  END IF;

  SELECT payment_mode INTO v_payment_mode
  FROM public.platform_settings
  WHERE id = 1;

  IF coalesce(v_payment_mode, 'test') <> 'test' THEN
    RAISE EXCEPTION 'Test coin credits are disabled when live billing is active.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_user_id
      AND is_banned = false
      AND email_verified = true
  ) THEN
    RAISE EXCEPTION 'Verified active account required to purchase coins.';
  END IF;

  -- Idempotency guard: never credit the same payment ID twice
  INSERT INTO public.payments (
    id,
    user_id,
    coins_added,
    amount_usd,
    currency,
    amount_display,
    discount_percent,
    description,
    mode,
    status,
    gateway
  )
  VALUES (
    trim(p_payment_id),
    v_user_id,
    p_amount,
    p_amount_usd,
    coalesce(nullif(trim(p_currency), ''), 'USD'),
    coalesce(nullif(trim(p_amount_display), ''), '$' || p_amount_usd::text),
    greatest(0, least(100, coalesce(p_discount_percent, 0))),
    coalesce(left(trim(p_description), 200), 'Test Coin Pack'),
    'test',
    'completed',
    'test'
  )
  ON CONFLICT (id) DO NOTHING
  RETURNING id INTO v_inserted_id;

  IF v_inserted_id IS NULL THEN
    SELECT coin_balance INTO v_new_balance
    FROM public.profiles
    WHERE id = v_user_id;
    RETURN v_new_balance;
  END IF;

  UPDATE public.profiles
  SET coin_balance = coin_balance + p_amount
  WHERE id = v_user_id
  RETURNING coin_balance INTO v_new_balance;

  RETURN v_new_balance;
END;
$$;

REVOKE ALL ON FUNCTION public.credit_test_coins(integer, text, numeric, text, text, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.credit_test_coins(integer, text, numeric, text, text, integer, text) TO authenticated;

-- ============================================================================
-- 6. PROMOTE YOUR ALREADY-REGISTERED ACCOUNT TO ADMIN
-- Runs safely in the Supabase SQL Editor (auth.uid() is NULL there).
-- ============================================================================
UPDATE public.profiles
SET role = 'admin'
WHERE lower(email) = 'mahinb542@gmail.com';
