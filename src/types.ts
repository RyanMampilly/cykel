export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type TrackStatus =
  | "idle"
  | "locating"
  | "recording"
  | "paused"
  | "saving"
  | "complete"
  | "error";

export type JourneyMode = "bike" | "walk";
export type Period = "week" | "month" | "lifetime";

export type Ride = {
  id: string | number;
  mode: JourneyMode;
  distanceKm: number;
  durationSeconds: number;
  recordedAt: string;
};
