-- 1. User Profiles
CREATE TABLE public.profiles (
id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
username TEXT UNIQUE,
vehicle_efficiency_l_per_100km NUMERIC(5,2) DEFAULT 8.9,
fuel_price_per_liter NUMERIC(5,3) DEFAULT 1.55,
emissions_factor_kg_per_l NUMERIC(5,3) DEFAULT 2.31,
created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile when a user registers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
INSERT INTO public.profiles (id, username)
VALUES (
NEW.id,
COALESCE(NEW.raw_user_meta_data->>'username', 'cyclist_' || substr(NEW.id::text, 1, 6))
);
RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Journeys Table
CREATE TABLE public.journeys (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
mode TEXT NOT NULL CHECK (mode IN ('bike', 'walk', 'ebike')),
started_at TIMESTAMPTZ NOT NULL,
ended_at TIMESTAMPTZ NOT NULL,
duration_seconds INTEGER NOT NULL,
distance_km NUMERIC(8,3) NOT NULL,
avg_speed_kmh NUMERIC(5,2) NOT NULL,
route_coordinates JSONB NOT NULL,
gasoline_saved_l NUMERIC(8,3) NOT NULL,
co2_avoided_kg NUMERIC(8,3) NOT NULL,
money_saved NUMERIC(8,2) NOT NULL,
battery_start_pct INTEGER,
battery_end_pct INTEGER,
energy_used_wh NUMERIC(8,2),
created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_journeys_user_date ON public.journeys (user_id, started_at DESC);

-- 3. Community Sustainability View
CREATE OR REPLACE VIEW public.community_stats AS
SELECT
COUNT(DISTINCT user_id) AS active_cyclists,
COUNT(id) AS total_journeys,
COALESCE(SUM(distance_km), 0) AS total_distance_km,
COALESCE(SUM(gasoline_saved_l), 0) AS total_gasoline_saved_l,
COALESCE(SUM(co2_avoided_kg), 0) AS total_co2_avoided_kg,
COALESCE(SUM(money_saved), 0) AS total_money_saved
FROM public.journeys;

-- 4. Security Policies (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journeys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users view own journeys" ON public.journeys FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own journeys" ON public.journeys FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own journeys" ON public.journeys FOR DELETE USING (auth.uid() = user_id);

