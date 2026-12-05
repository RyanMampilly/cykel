"use client";

import dynamic from "next/dynamic";
import type { Coordinate } from "./shared-types";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <div className="map-loading" role="status">Loading map…</div>,
});

export default function ClientLeafletMap({ coordinates }: { coordinates: Coordinate[] }) {
  return (
    <div className="map-preview" aria-label="OpenStreetMap showing your journey">
      <LeafletMap coordinates={coordinates} />
      {coordinates.length === 0 && (
        <div className="map-empty-overlay">Your GPS marker appears after location lock</div>
      )}
    </div>
  );
}
