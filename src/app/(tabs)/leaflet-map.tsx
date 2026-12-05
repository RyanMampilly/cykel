"use client";

import { useEffect } from "react";
import L, { type LatLngTuple } from "leaflet";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import type { Coordinate } from "./shared-types";

const defaultCenter: LatLngTuple = [43.4675, -79.6877];

const currentLocationIcon = L.divIcon({
  className: "cykel-location-icon",
  html: "<span></span>",
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function FitRoute({ positions }: { positions: LatLngTuple[] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 1) {
      map.setView(positions[0], 15);
    } else if (positions.length > 1) {
      map.fitBounds(positions, { padding: [24, 24], maxZoom: 16 });
    }
  }, [map, positions]);

  return null;
}

export default function LeafletMap({ coordinates }: { coordinates: Coordinate[] }) {
  const positions: LatLngTuple[] = coordinates.map(({ latitude, longitude }) => [
    latitude,
    longitude,
  ]);
  const currentPosition = positions.at(-1);

  return (
    <MapContainer
      className="leaflet-map"
      center={currentPosition ?? defaultCenter}
      zoom={currentPosition ? 15 : 12}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitRoute positions={positions} />
      {positions.length > 1 && (
        <Polyline positions={positions} pathOptions={{ color: "#168a45", weight: 5 }} />
      )}
      {currentPosition && (
        <Marker position={currentPosition} icon={currentLocationIcon}>
          <Popup>Current GPS location</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
