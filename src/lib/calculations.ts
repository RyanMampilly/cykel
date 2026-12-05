export type SavingsProfile = {
  vehicle_efficiency_l_per_100km?: number;
  fuel_price_per_liter?: number;
  emissions_factor_kg_per_l?: number;
};

export type Savings = {
  gasoline_saved_l: number;
  co2_avoided_kg: number;
  money_saved: number;
};

/** Average speed in km/h from a distance and a duration. */
export function calcAvgSpeedKmh(distanceKm: number, durationSeconds: number) {
  const hours = durationSeconds / 3600;
  if (!Number.isFinite(hours) || hours <= 0) return 0;
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) return 0;
  return Number((distanceKm / hours).toFixed(2));
}

const round3 = (value: number) => Number(value.toFixed(3));
const round2 = (value: number) => Number(value.toFixed(2));

/** Estimate fuel, CO2, and money savings using profile values or defaults. */
export function calcSavings(distanceKm: number, profile: SavingsProfile = {}): Savings {
  const efficiency = profile.vehicle_efficiency_l_per_100km ?? 8.9;
  const fuelPrice = profile.fuel_price_per_liter ?? 1.55;
  const emissions = profile.emissions_factor_kg_per_l ?? 2.31;
  const gasoline = Number.isFinite(distanceKm) && distanceKm > 0
    ? (distanceKm / 100) * efficiency
    : 0;

  return {
    gasoline_saved_l: round3(gasoline),
    co2_avoided_kg: round3(gasoline * emissions),
    money_saved: round2(gasoline * fuelPrice),
  };
}
