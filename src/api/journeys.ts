import type { Coordinate, JourneyMode } from "@/types";
import { supabase } from "../lib/supabase";

export type JourneyRecord = {
  id: string;
  user_id: string;
  mode: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  distance_km: number;
  avg_speed_kmh: number;
  gasoline_saved_l: number;
  co2_avoided_kg: number;
  money_saved: number;
  created_at: string;
};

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

export async function listJourneys(): Promise<JourneyRecord[]> {
  const { data, error } = await supabase
    .from("journeys")
    .select(JOURNEY_COLUMNS)
    .order("started_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as JourneyRecord[];
}

export async function createJourney({
  id,
  userId,
  mode,
  distanceKm,
  durationSeconds,
  avgSpeedKmh,
  gasolineSavedL,
  co2AvoidedKg,
  moneySaved,
  routeCoordinates = [],
}: {
  id: string;
  userId: string;
  mode: JourneyMode;
  distanceKm: number;
  durationSeconds: number;
  avgSpeedKmh: number;
  gasolineSavedL: number;
  co2AvoidedKg: number;
  moneySaved: number;
  routeCoordinates?: Coordinate[];
}): Promise<JourneyRecord> {
  const endedAt = new Date();
  const startedAt = new Date(endedAt.getTime() - durationSeconds * 1000);

  const { data, error } = await supabase
    .from("journeys")
    .insert({
      id,
      user_id: userId,
      mode,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      duration_seconds: durationSeconds,
      distance_km: distanceKm,
      avg_speed_kmh: avgSpeedKmh,
      route_coordinates: routeCoordinates,
      gasoline_saved_l: gasolineSavedL,
      co2_avoided_kg: co2AvoidedKg,
      money_saved: moneySaved,
    })
    .select(JOURNEY_COLUMNS)
    .single();

  if (error?.code === "23505") {
    const { data: existing, error: lookupError } = await supabase
      .from("journeys")
      .select(JOURNEY_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return existing as JourneyRecord;
  }
  if (error) throw error;
  return data as JourneyRecord;
}
