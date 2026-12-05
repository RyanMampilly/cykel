import { supabase } from "../lib/supabase";

export type UserProfile = {
  id: string;
  username: string | null;
  vehicle_efficiency_l_per_100km: number | null;
  fuel_price_per_liter: number | null;
  emissions_factor_kg_per_l: number | null;
};

export type ProfileAssumptions = Pick<
  UserProfile,
  "vehicle_efficiency_l_per_100km" | "fuel_price_per_liter" | "emissions_factor_kg_per_l"
>;

const PROFILE_COLUMNS =
  "id, username, vehicle_efficiency_l_per_100km, fuel_price_per_liter, emissions_factor_kg_per_l";

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data as UserProfile | null;
}

export async function updateProfile(
  userId: string,
  values: Partial<ProfileAssumptions>,
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .update(values)
    .eq("id", userId)
    .select(PROFILE_COLUMNS)
    .single();

  if (error) throw error;
  return data as UserProfile;
}
