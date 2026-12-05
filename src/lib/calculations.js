// Pure, platform-agnostic helpers. No DOM/browser APIs, so these port to
// React Native unchanged.

/** Average speed in km/h from a distance and a duration. */
export function calcAvgSpeedKmh(distanceKm, durationSeconds) {
  const hours = Number(durationSeconds) / 3600;
  if (!Number.isFinite(hours) || hours <= 0) return 0;
  const distance = Number(distanceKm);
  if (!Number.isFinite(distance) || distance <= 0) return 0;
  return Number((distance / hours).toFixed(2));
}

const round3 = (value) => Number(value.toFixed(3));
const round2 = (value) => Number(value.toFixed(2));

/**
 * Estimate the fuel/CO2/money avoided by not driving, using the defaults from
 * the user's profile (schema: profiles.vehicle_efficiency_l_per_100km,
 * fuel_price_per_liter, emissions_factor_kg_per_l).
 */
export function calcSavings(distanceKm, profile = {}) {
  const efficiency = Number(profile?.vehicle_efficiency_l_per_100km ?? 8.9);
  const fuelPrice = Number(profile?.fuel_price_per_liter ?? 1.55);
  const emissions = Number(profile?.emissions_factor_kg_per_l ?? 2.31);

  const distance = Number(distanceKm);
  const gasoline = Number.isFinite(distance) && distance > 0 ? (distance / 100) * efficiency : 0;

  return {
    gasoline_saved_l: round3(gasoline),
    co2_avoided_kg: round3(gasoline * emissions),
    money_saved: round2(gasoline * fuelPrice),
  };
}

/** Human-friendly duration formatting (e.g. "1h 5m 3s"). */
export function formatDuration(totalSeconds) {
  const seconds = Number(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m ${rest}s`;
  if (minutes > 0) return `${minutes}m ${rest}s`;
  return `${rest}s`;
}
