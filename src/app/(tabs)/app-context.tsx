"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Coordinate, JourneyMode, Period, Ride, TrackStatus } from "./shared-types";
export type { Coordinate, JourneyMode, Period, Ride, TrackStatus } from "./shared-types";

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
  startJourney: () => void;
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

function locationErrorMessage(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) {
    return "Location access is blocked. Allow location access in your browser settings, then try again.";
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return "Your location is unavailable right now. Move somewhere with a clearer GPS signal and retry.";
  }
  return "Finding your location took too long. Check your signal and try again.";
}

export function AppProvider({ children }: Readonly<{ children: React.ReactNode }>) {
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

  const watchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<Coordinate | null>(null);
  const totalDistanceRef = useRef(0);
  const elapsedBaseRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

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
  const periodLabel = period === "week" ? "This week" : period === "month" ? "This month" : "Lifetime";

  useEffect(() => {
    if (trackStatus !== "recording") return;
    timerRef.current = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedSeconds(
          elapsedBaseRef.current + Math.floor((Date.now() - startedAtRef.current) / 1000),
        );
      }
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [trackStatus]);

  useEffect(
    () => () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    [],
  );

  function clearLocationWatch() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }

  function startJourney() {
    setLocationError("");
    if (!("geolocation" in navigator)) {
      setTrackStatus("error");
      setLocationError("Location tracking isn't available in this browser.");
      return;
    }

    const isResuming = routePoints.length > 0;
    setTrackStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        if (!isResuming) {
          lastPositionRef.current = point;
          totalDistanceRef.current = 0;
          elapsedBaseRef.current = 0;
          startedAtRef.current = null;
          setDistanceKm(0);
          setElapsedSeconds(0);
          setRoutePoints([point]);
          setLastRide(null);
        } else {
          lastPositionRef.current = point;
          setRoutePoints((previous) => [...previous, point]);
        }

        startedAtRef.current = Date.now();
        setTrackStatus("recording");
        watchIdRef.current = navigator.geolocation.watchPosition(
          (nextPosition) => {
            const nextPoint = {
              latitude: nextPosition.coords.latitude,
              longitude: nextPosition.coords.longitude,
            };
            const previousPoint = lastPositionRef.current;
            if (previousPoint) {
              const stepDistance = haversineDistance(previousPoint, nextPoint);
              if (stepDistance > 0.005 && stepDistance < 0.5) {
                totalDistanceRef.current += stepDistance;
                setDistanceKm(totalDistanceRef.current);
              }
            }
            lastPositionRef.current = nextPoint;
            setRoutePoints((previous) => [...previous.slice(-299), nextPoint]);
          },
          (error) => {
            clearLocationWatch();
            if (startedAtRef.current !== null) {
              elapsedBaseRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
              startedAtRef.current = null;
              setElapsedSeconds(elapsedBaseRef.current);
            }
            setTrackStatus("error");
            setLocationError(locationErrorMessage(error));
          },
          { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
        );
      },
      (error) => {
        setTrackStatus("error");
        setLocationError(locationErrorMessage(error));
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
  }

  function pauseJourney() {
    if (startedAtRef.current !== null) {
      elapsedBaseRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
      startedAtRef.current = null;
      setElapsedSeconds(elapsedBaseRef.current);
    }
    clearLocationWatch();
    setTrackStatus("paused");
  }

  function stopJourney() {
    if (startedAtRef.current !== null) {
      elapsedBaseRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
      startedAtRef.current = null;
    }
    setElapsedSeconds(elapsedBaseRef.current);
    clearLocationWatch();

    if (totalDistanceRef.current <= 0) {
      setTrackStatus("error");
      setLocationError("No distance was recorded, so this journey wasn't saved. Move into an open area and try again.");
      return;
    }

    const ride: Ride = {
      id: Date.now(),
      mode: journeyMode,
      distanceKm: totalDistanceRef.current,
      durationSeconds: elapsedBaseRef.current,
      recordedAt: new Date().toISOString(),
    };
    setRides((previous) => [ride, ...previous]);
    setLastRide(ride);
    setTrackStatus("complete");
    setLocationError("");
  }

  function discardJourney() {
    clearLocationWatch();
    lastPositionRef.current = null;
    totalDistanceRef.current = 0;
    elapsedBaseRef.current = 0;
    startedAtRef.current = null;
    setDistanceKm(0);
    setElapsedSeconds(0);
    setRoutePoints([]);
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
