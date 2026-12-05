import * as Location from "expo-location";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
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
  stopJourney: () => void;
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [trackStatus, setTrackStatus] = useState<TrackStatus>("idle");
  const [journeyMode, setJourneyMode] = useState<JourneyMode>("bike");
  const [locationError, setLocationError] = useState("");
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [routePoints, setRoutePoints] = useState<Coordinate[]>([]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [lastRide, setLastRide] = useState<Ride | null>(null);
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
    if (trackStatus === "locating" || trackStatus === "recording") return;

    setLocationError("");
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

  function stopJourney() {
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
      id: Date.now(),
      mode: journeyMode,
      distanceKm: totalDistance.current,
      durationSeconds: elapsedBase.current,
      recordedAt: new Date().toISOString(),
    };
    setRides((previous) => [ride, ...previous]);
    setLastRide(ride);
    setTrackStatus("complete");
    setLocationError("");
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
