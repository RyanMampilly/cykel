import { supabase } from '../lib/supabase';

const PROFILE_COLUMNS =
  'id, username, vehicle_efficiency_l_per_100km, fuel_price_per_liter, emissions_factor_kg_per_l';

/** Fetch the signed-in user's profile, or null if the trigger has not created it. */
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}
