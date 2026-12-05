// Platform-agnostic data layer: no DOM or browser APIs in this file.
// This module can be reused as-is in a React Native app.
import { supabase } from '../lib/supabase';

const JOURNEY_COLUMNS = `
  id,
  user_id,
  mode,
  started_at,
  ended_at,
  duration_seconds,
  distance_km,
  avg_speed_kmh,
  gasoline_saved_l,
  co2_avoided_kg,
  money_saved,
  created_at
`;

/** Read the signed-in user's journeys, newest first (RLS scopes them). */
export async function listJourneys() {
  const { data, error } = await supabase
    .from('journeys')
    .select(JOURNEY_COLUMNS)
    .order('started_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Insert a journey. `ended_at` is "now" and `started_at` is derived from the
 * duration. `route_coordinates` is an empty array until GPS tracking exists.
 */
export async function createJourney({
  userId,
  mode,
  distanceKm,
  durationSeconds,
  avgSpeedKmh,
  gasoline_saved_l,
  co2_avoided_kg,
  money_saved,
}) {
  const endedAt = new Date();
  const startedAt = new Date(endedAt.getTime() - durationSeconds * 1000);

  const { data, error } = await supabase
    .from('journeys')
    .insert({
      user_id: userId,
      mode,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      duration_seconds: durationSeconds,
      distance_km: distanceKm,
      avg_speed_kmh: avgSpeedKmh,
      route_coordinates: [],
      gasoline_saved_l,
      co2_avoided_kg,
      money_saved,
    })
    .select(JOURNEY_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}
