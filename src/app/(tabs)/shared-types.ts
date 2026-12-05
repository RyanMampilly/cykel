export type Coordinate = { latitude: number; longitude: number };
export type TrackStatus = "idle" | "locating" | "recording" | "paused" | "complete" | "error";
export type JourneyMode = "bike" | "walk";
export type Period = "week" | "month" | "lifetime";
export type Ride = {
  id: number;
  mode: JourneyMode;
  distanceKm: number;
  durationSeconds: number;
  recordedAt: string;
};
export type IconName =
  | "home"
  | "bike"
  | "walk"
  | "route"
  | "leaf"
  | "community"
  | "person"
  | "arrow"
  | "pin"
  | "clock"
  | "check"
  | "close"
  | "settings";
export type NavigationItem = {
  href: string;
  label: string;
  icon: IconName;
};
