-- SUPABASE SCHEMA FOR MAKUL MARKET
-- Run this in the Supabase SQL Editor

-- 1. Profiles Table (Extends Auth Users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  email TEXT UNIQUE,
  phone_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Addresses Table
CREATE TABLE IF NOT EXISTS addresses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL, -- e.g. 'Ev', 'Is'
  full_address TEXT NOT NULL,
  icon TEXT DEFAULT 'MapPin', -- Home, Briefcase, MapPin
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Discovery Products (Cache for daily prices)
CREATE TABLE IF NOT EXISTS discovery_products (
  id TEXT PRIMARY KEY, -- We'll use the same IDs from our unified search
  title TEXT NOT NULL,
  brand TEXT,
  market TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  volume TEXT,
  unit_price TEXT,
  image_url TEXT,
  url TEXT,
  source TEXT, -- 'marketfiyati' or 'scraper'
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Product Price History (Optional but good for analytics)
CREATE TABLE IF NOT EXISTS price_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id TEXT NOT NULL,
  market_id TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  checked_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Nutrition Cache (rule/AI supported product nutrition registry)
CREATE TABLE IF NOT EXISTS nutrition_cache (
  name_key TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  kcal DECIMAL(10,2) NOT NULL DEFAULT 0,
  protein DECIMAL(10,2) NOT NULL DEFAULT 0,
  carbs DECIMAL(10,2) NOT NULL DEFAULT 0,
  fat DECIMAL(10,2) NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'rule', -- rule | ai
  confidence DECIMAL(4,3) NOT NULL DEFAULT 0.8,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. AI Runtime Observability (best-effort telemetry)
CREATE TABLE IF NOT EXISTS ai_runtime_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  provider TEXT NOT NULL, -- qwen
  tag TEXT,
  model TEXT,
  success BOOLEAN NOT NULL DEFAULT false,
  error_type TEXT,
  error_message TEXT,
  status_code INT,
  latency_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_products ENABLE ROW LEVEL SECURITY; -- Publicly readable
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutrition_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_runtime_events ENABLE ROW LEVEL SECURITY;

-- POLICIES

-- Profiles: Users can only view/edit their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Addresses: Users can only view/edit their own addresses
DROP POLICY IF EXISTS "Users can view own addresses" ON addresses;
CREATE POLICY "Users can view own addresses" ON addresses FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own addresses" ON addresses;
CREATE POLICY "Users can insert own addresses" ON addresses FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own addresses" ON addresses;
CREATE POLICY "Users can update own addresses" ON addresses FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own addresses" ON addresses;
CREATE POLICY "Users can delete own addresses" ON addresses FOR DELETE USING (auth.uid() = user_id);

-- Discovery Products: Everyone can read
DROP POLICY IF EXISTS "Public discovery access" ON discovery_products;
CREATE POLICY "Public discovery access" ON discovery_products FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public nutrition cache access" ON nutrition_cache;
CREATE POLICY "Public nutrition cache access" ON nutrition_cache FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public ai runtime read" ON ai_runtime_events;
CREATE POLICY "Public ai runtime read" ON ai_runtime_events FOR SELECT USING (true);

-- Trigger for updated_at in profiles
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();

-- 6. Recipe Likes
CREATE TABLE IF NOT EXISTS recipe_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  recipe_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

ALTER TABLE recipe_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public likes read" ON recipe_likes;
CREATE POLICY "Public likes read" ON recipe_likes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can like recipes" ON recipe_likes;
CREATE POLICY "Users can like recipes" ON recipe_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can unlike recipes" ON recipe_likes;
CREATE POLICY "Users can unlike recipes" ON recipe_likes FOR DELETE USING (auth.uid() = user_id);
-- 6. Trigger for automatic profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Markets Table
CREATE TABLE IF NOT EXISTS markets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL CHECK (brand IN ('sok', 'migros', 'a101', 'carrefour')),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  delivery_radius_km INTEGER NOT NULL,
  min_order_amount INTEGER NOT NULL DEFAULT 0,
  has_online_support BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Products Table (master product data)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Prices Table (each product's price at each market)
CREATE TABLE IF NOT EXISTS prices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  market_id TEXT NOT NULL REFERENCES markets(id) ON DELETE CASCADE,
  price NUMERIC(10,2) NOT NULL,
  unit_price TEXT,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  delivery_time_min INTEGER,
  scraped_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, market_id)
);

-- 10. User Baskets (optional)
CREATE TABLE IF NOT EXISTS user_baskets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  items JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_prices_product_market ON prices(product_id, market_id);
CREATE INDEX IF NOT EXISTS idx_prices_scraped_at ON prices(scraped_at DESC);
CREATE INDEX IF NOT EXISTS idx_markets_location ON markets(latitude, longitude);

-- Enable RLS
ALTER TABLE markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_baskets ENABLE ROW LEVEL SECURITY;

-- Public read access for markets, products, prices
DROP POLICY IF EXISTS "Public markets access" ON markets;
CREATE POLICY "Public markets access" ON markets FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public products access" ON products;
CREATE POLICY "Public products access" ON products FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public prices access" ON prices;
CREATE POLICY "Public prices access" ON prices FOR SELECT USING (true);

-- User baskets policies
DROP POLICY IF EXISTS "Users can view own baskets" ON user_baskets;
CREATE POLICY "Users can view own baskets" ON user_baskets FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert own baskets" ON user_baskets;
CREATE POLICY "Users can insert own baskets" ON user_baskets FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own baskets" ON user_baskets;
CREATE POLICY "Users can update own baskets" ON user_baskets FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own baskets" ON user_baskets;
CREATE POLICY "Users can delete own baskets" ON user_baskets FOR DELETE USING (auth.uid() = user_id);

-- Trigger for updated_at in user_baskets
CREATE OR REPLACE TRIGGER set_user_baskets_updated_at
BEFORE UPDATE ON user_baskets
FOR EACH ROW
EXECUTE FUNCTION handle_updated_at();
