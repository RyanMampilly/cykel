import * as Location from "expo-location";
import * as Crypto from "expo-crypto";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createJourney, listJourneys } from "@/api/journeys";
import { getProfile, updateProfile } from "@/api/profiles";
import type { ProfileAssumptions } from "@/api/profiles";
import { useAuth } from "@/context/auth-context";
import {
  DEFAULT_IMPACT_ASSUMPTIONS,
  calcAvgSpeedKmh,
  calcSavings,
} from "@/lib/calculations";
import type { Coordinate, JourneyMode, Period, Ride, TrackStatus } from "@/types";

type AppContextValue = {
  trackStatus: TrackStatus;
  journeyMode: JourneyMode;
  setJourneyMode: (mode: JourneyMode) => void;
  locationError: string;
  distanceKm: number;
  elapsedSeconds: number;
  routePoints: Coordinate[];
  rides: Ride[];
  lastRide: Ride | null;
  profileUsername: string;
  databaseLoading: boolean;
  accountDataLoaded: boolean;
  databaseError: string;
  reloadDatabaseData: () => void;
  journeySaving: boolean;
  journeySaveError: string;
  retrySaveJourney: () => Promise<void>;
  unit: "km" | "mi";
  setUnit: (unit: "km" | "mi") => void;
  period: Period;
  setPeriod: (period: Period) => void;
  periodRides: Ride[];
  periodDistance: number;
  periodLabel: string;
  fuelEconomy: string;
  setFuelEconomy: (value: string) => void;
  fuelPrice: string;
  setFuelPrice: (value: string) => void;
  emissionsFactor: string;
  setEmissionsFactor: (value: string) => void;
  assumeCarReplacement: boolean;
  setAssumeCarReplacement: (value: boolean) => void;
  hasAssumptions: boolean;
  litresSaved: number | null;
  co2Avoided: number | null;
  moneySaved: number | null;
  formatDistance: (kilometres: number, precision?: number) => string;
  distanceInSelectedUnit: (kilometres: number) => number;
  startJourney: () => Promise<void>;
  pauseJourney: () => void;
  stopJourney: () => Promise<void>;
  discardJourney: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function haversineDistance(a: Coordinate, b: Coordinate) {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const latitudeDelta = toRadians(b.latitude - a.latitude);
  const longitudeDelta = toRadians(b.longitude - a.longitude);
  const arc =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) *
      Math.cos(toRadians(b.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

function formatLocationError(error: unknown) {
  if (error instanceof Error && error.message) {
    return `Couldn't get your location: ${error.message}`;
  }
  return "Couldn't get your location. Check your device settings and try again.";
}

function positiveAssumptionOrDefault(value: number | null | undefined, fallback: number) {
  return value != null && Number.isFinite(value) && value > 0 ? value : fallback;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [trackStatus, setTrackStatus] = useState<TrackStatus>("idle");
  const [journeyMode, setJourneyMode] = useState<JourneyMode>("bike");
  const [locationError, setLocationError] = useState("");
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [routePoints, setRoutePoints] = useState<Coordinate[]>([]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [lastRide, setLastRide] = useState<Ride | null>(null);
  const [profileUsername, setProfileUsername] = useState("");
  const [databaseLoading, setDatabaseLoading] = useState(false);
  const [accountDataLoaded, setAccountDataLoaded] = useState(false);
  const [databaseError, setDatabaseError] = useState("");
  const [databaseLoadVersion, setDatabaseLoadVersion] = useState(0);
  const [journeySaving, setJourneySaving] = useState(false);
  const [journeySaveError, setJourneySaveError] = useState("");
  const [unit, setUnit] = useState<"km" | "mi">("km");
  const [period, setPeriod] = useState<Period>("week");
  const [fuelEconomy, setFuelEconomy] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [emissionsFactor, setEmissionsFactor] = useState("");
  const [assumeCarReplacement, setAssumeCarReplacement] = useState(false);

  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const lastPosition = useRef<Coordinate | null>(null);
  const totalDistance = useRef(0);
  const elapsedBase = useRef(0);
  const startedAt = useRef<number | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    setAssumeCarReplacement(Boolean(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setRides([]);
      setLastRide(null);
      setProfileUsername("");
      setFuelEconomy("");
      setFuelPrice("");
      setEmissionsFactor("");
      setAssumeCarReplacement(false);
      setAccountDataLoaded(false);
      setDatabaseError("");
      setDatabaseLoading(false);
      setJourneySaving(false);
      setJourneySaveError("");
      return;
    }

    let active = true;
    setDatabaseLoading(true);
    setAccountDataLoaded(false);
    setDatabaseError("");
    setRides([]);
    setLastRide(null);
    setFuelEconomy(String(DEFAULT_IMPACT_ASSUMPTIONS.vehicle_efficiency_l_per_100km));
    setFuelPrice(String(DEFAULT_IMPACT_ASSUMPTIONS.fuel_price_per_liter));
    setEmissionsFactor(String(DEFAULT_IMPACT_ASSUMPTIONS.emissions_factor_kg_per_l));

    void Promise.all([listJourneys(), getProfile(userId)])
      .then(async ([journeyRecords, profile]) => {
        if (!active) return;
        setAccountDataLoaded(true);
        setRides(
          journeyRecords.map((journey) => ({
            id: journey.id,
            mode: journey.mode === "walk" ? "walk" : "bike",
            distanceKm: Number(journey.distance_km),
            durationSeconds: Number(journey.duration_seconds),
            recordedAt: journey.started_at,
          })),
        );
        setProfileUsername(profile?.username ?? "");
        const assumptions = {
          vehicle_efficiency_l_per_100km: positiveAssumptionOrDefault(
            profile?.vehicle_efficiency_l_per_100km,
            DEFAULT_IMPACT_ASSUMPTIONS.vehicle_efficiency_l_per_100km,
          ),
          fuel_price_per_liter: positiveAssumptionOrDefault(
            profile?.fuel_price_per_liter,
            DEFAULT_IMPACT_ASSUMPTIONS.fuel_price_per_liter,
          ),
          emissions_factor_kg_per_l: positiveAssumptionOrDefault(
            profile?.emissions_factor_kg_per_l,
            DEFAULT_IMPACT_ASSUMPTIONS.emissions_factor_kg_per_l,
          ),
        };
        setFuelEconomy(String(assumptions.vehicle_efficiency_l_per_100km));
        setFuelPrice(String(assumptions.fuel_price_per_liter));
        setEmissionsFactor(String(assumptions.emissions_factor_kg_per_l));

        const missingAssumptions: Partial<ProfileAssumptions> = {};
        if (profile?.vehicle_efficiency_l_per_100km !== assumptions.vehicle_efficiency_l_per_100km) {
          missingAssumptions.vehicle_efficiency_l_per_100km =
            assumptions.vehicle_efficiency_l_per_100km;
        }
        if (profile?.fuel_price_per_liter !== assumptions.fuel_price_per_liter) {
          missingAssumptions.fuel_price_per_liter = assumptions.fuel_price_per_liter;
        }
        if (profile?.emissions_factor_kg_per_l !== assumptions.emissions_factor_kg_per_l) {
          missingAssumptions.emissions_factor_kg_per_l = assumptions.emissions_factor_kg_per_l;
        }

        if (Object.keys(missingAssumptions).length > 0) {
          try {
            await updateProfile(userId, missingAssumptions);
          } catch (error) {
            if (!active) return;
            const detail =
              error instanceof Error ? error.message : "Please check your connection and retry.";
            setDatabaseError(
              `Default impact assumptions are active for this session, but couldn't be saved to your profile: ${detail}`,
            );
          }
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setDatabaseError(
          error instanceof Error ? error.message : "Unable to load your account data.",
        );
      })
      .finally(() => {
        if (active) setDatabaseLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, databaseLoadVersion]);

  function reloadDatabaseData() {
    setDatabaseLoadVersion((version) => version + 1);
  }

  const distanceInSelectedUnit = (kilometres: number) =>
    unit === "km" ? kilometres : kilometres * 0.621371;

  const periodStart = new Date();
  periodStart.setHours(0, 0, 0, 0);
  if (period === "week") {
    periodStart.setDate(periodStart.getDate() - ((periodStart.getDay() + 6) % 7));
  } else if (period === "month") {
    periodStart.setDate(1);
  }

  const periodRides =
    period === "lifetime"
      ? rides
      : rides.filter((ride) => new Date(ride.recordedAt) >= periodStart);
  const periodDistance = periodRides.reduce((sum, ride) => sum + ride.distanceKm, 0);
  const hasAssumptions =
    assumeCarReplacement &&
    Number(fuelEconomy) > 0 &&
    Number(fuelPrice) > 0 &&
    Number(emissionsFactor) > 0;
  const litresSaved = hasAssumptions ? (periodDistance * Number(fuelEconomy)) / 100 : null;
  const co2Avoided = litresSaved === null ? null : litresSaved * Number(emissionsFactor);
  const moneySaved = litresSaved === null ? null : litresSaved * Number(fuelPrice);
  const periodLabel =
    period === "week" ? "This week" : period === "month" ? "This month" : "Lifetime";

  useEffect(() => {
    if (trackStatus !== "recording") return;
    const timer = setInterval(() => {
      if (startedAt.current !== null) {
        setElapsedSeconds(
          elapsedBase.current + Math.floor((Date.now() - startedAt.current) / 1000),
        );
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [trackStatus]);

  useEffect(
    () => () => {
      locationSubscription.current?.remove();
    },
    [],
  );

  function removeLocationSubscription() {
    locationSubscription.current?.remove();
    locationSubscription.current = null;
  }

  async function startJourney() {
    if (
      trackStatus === "locating" ||
      trackStatus === "recording" ||
      trackStatus === "saving"
    ) {
      return;
    }

    setLocationError("");
    setJourneySaveError("");
    setTrackStatus("locating");

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setTrackStatus("error");
        setLocationError(
          "Location access is needed to record a journey. Allow it in your device settings, then try again.",
        );
        return;
      }

      const isResuming =
        trackStatus === "paused" || (trackStatus === "error" && routePoints.length > 0);
      const initialPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const initialPoint = {
        latitude: initialPosition.coords.latitude,
        longitude: initialPosition.coords.longitude,
      };

      if (!isResuming) {
        totalDistance.current = 0;
        elapsedBase.current = 0;
        setDistanceKm(0);
        setElapsedSeconds(0);
        setRoutePoints([initialPoint]);
        setLastRide(null);
      } else {
        setRoutePoints((previous) => [...previous, initialPoint]);
      }
      lastPosition.current = initialPoint;
      startedAt.current = Date.now();

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 3,
        },
        (position) => {
          const nextPoint = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          const previousPoint = lastPosition.current;
          if (previousPoint) {
            const stepDistance = haversineDistance(previousPoint, nextPoint);
            if (stepDistance > 0.005 && stepDistance < 0.5) {
              totalDistance.current += stepDistance;
              setDistanceKm(totalDistance.current);
            }
          }
          lastPosition.current = nextPoint;
          setRoutePoints((previous) => [...previous.slice(-299), nextPoint]);
        },
      );
      setTrackStatus("recording");
    } catch (error) {
      removeLocationSubscription();
      if (startedAt.current !== null) {
        elapsedBase.current += Math.floor((Date.now() - startedAt.current) / 1000);
        startedAt.current = null;
      }
      setElapsedSeconds(elapsedBase.current);
      setTrackStatus("error");
      setLocationError(formatLocationError(error));
    }
  }

  function pauseJourney() {
    if (startedAt.current !== null) {
      elapsedBase.current += Math.floor((Date.now() - startedAt.current) / 1000);
      startedAt.current = null;
      setElapsedSeconds(elapsedBase.current);
    }
    removeLocationSubscription();
    setTrackStatus("paused");
  }

  async function saveRideToDatabase(ride: Ride, coordinates: Coordinate[]) {
    if (!userId) throw new Error("Sign in again before saving this journey.");

    const savings = hasAssumptions
      ? calcSavings(ride.distanceKm, {
          vehicle_efficiency_l_per_100km: Number(fuelEconomy),
          fuel_price_per_liter: Number(fuelPrice),
          emissions_factor_kg_per_l: Number(emissionsFactor),
        })
      : { gasoline_saved_l: 0, co2_avoided_kg: 0, money_saved: 0 };

    const savedJourney = await createJourney({
      id: String(ride.id),
      userId,
      mode: ride.mode,
      distanceKm: ride.distanceKm,
      durationSeconds: ride.durationSeconds,
      avgSpeedKmh: calcAvgSpeedKmh(ride.distanceKm, ride.durationSeconds),
      gasolineSavedL: savings.gasoline_saved_l,
      co2AvoidedKg: savings.co2_avoided_kg,
      moneySaved: savings.money_saved,
      routeCoordinates: coordinates,
    });
    const savedRide: Ride = {
      id: savedJourney.id,
      mode: savedJourney.mode === "walk" ? "walk" : "bike",
      distanceKm: Number(savedJourney.distance_km),
      durationSeconds: Number(savedJourney.duration_seconds),
      recordedAt: savedJourney.started_at,
    };

    setRides((previous) =>
      previous.map((currentRide) => (currentRide.id === ride.id ? savedRide : currentRide)),
    );
    setLastRide((currentRide) => (currentRide?.id === ride.id ? savedRide : currentRide));
  }

  async function stopJourney() {
    if (trackStatus === "saving") return;
    if (startedAt.current !== null) {
      elapsedBase.current += Math.floor((Date.now() - startedAt.current) / 1000);
      startedAt.current = null;
    }
    setElapsedSeconds(elapsedBase.current);
    removeLocationSubscription();

    if (totalDistance.current <= 0) {
      setTrackStatus("error");
      setLocationError(
        "No distance was recorded, so this journey wasn't saved. Move into an open area and try again.",
      );
      return;
    }

    const ride: Ride = {
      id: Crypto.randomUUID(),
      mode: journeyMode,
      distanceKm: totalDistance.current,
      durationSeconds: elapsedBase.current,
      recordedAt: new Date().toISOString(),
    };
    setRides((previous) => [ride, ...previous]);
    setLastRide(ride);
    setLocationError("");
    setJourneySaveError("");
    setJourneySaving(true);
    setTrackStatus("saving");
    try {
      await saveRideToDatabase(ride, routePoints);
      setTrackStatus("complete");
    } catch (error) {
      setJourneySaveError(
        error instanceof Error ? error.message : "The journey could not be saved to your account.",
      );
      setTrackStatus("complete");
    } finally {
      setJourneySaving(false);
    }
  }

  async function retrySaveJourney() {
    if (!lastRide || journeySaving) return;
    setJourneySaveError("");
    setJourneySaving(true);
    setTrackStatus("saving");
    try {
      await saveRideToDatabase(lastRide, routePoints);
      setTrackStatus("complete");
    } catch (error) {
      setJourneySaveError(
        error instanceof Error ? error.message : "The journey could not be saved to your account.",
      );
      setTrackStatus("complete");
    } finally {
      setJourneySaving(false);
    }
  }

  function discardJourney() {
    removeLocationSubscription();
    lastPosition.current = null;
    totalDistance.current = 0;
    elapsedBase.current = 0;
    startedAt.current = null;
    setDistanceKm(0);
    setElapsedSeconds(0);
    setRoutePoints([]);
    setLastRide(null);
    setLocationError("");
    setTrackStatus("idle");
  }

  function formatDistance(kilometres: number, precision = 1) {
    return `${distanceInSelectedUnit(kilometres).toFixed(precision)} ${unit}`;
  }

  return (
    <AppContext.Provider
      value={{
        trackStatus,
        journeyMode,
        setJourneyMode,
        locationError,
        distanceKm,
        elapsedSeconds,
        routePoints,
        rides,
        lastRide,
        profileUsername,
        databaseLoading,
        accountDataLoaded,
        databaseError,
        reloadDatabaseData,
        journeySaving,
        journeySaveError,
        retrySaveJourney,
        unit,
        setUnit,
        period,
        setPeriod,
        periodRides,
        periodDistance,
        periodLabel,
        fuelEconomy,
        setFuelEconomy,
        fuelPrice,
        setFuelPrice,
        emissionsFactor,
        setEmissionsFactor,
        assumeCarReplacement,
        setAssumeCarReplacement,
        hasAssumptions,
        litresSaved,
        co2Avoided,
        moneySaved,
        formatDistance,
        distanceInSelectedUnit,
        startJourney,
        pauseJourney,
        stopJourney,
        discardJourney,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useCykel() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useCykel must be used within AppProvider");
  return context;
}

export function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;
  return `${remainingSeconds}s`;
}
