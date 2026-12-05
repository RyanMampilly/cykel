import { MaterialCommunityIcons } from "@expo/vector-icons";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";
import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Coordinate } from "@/types";
import { colors, fonts } from "@/theme";

const initialRegion = {
  latitude: 43.4675,
  longitude: -79.6877,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export function NativeJourneyMap({ coordinates }: { coordinates: Coordinate[] }) {
  const latest = coordinates[coordinates.length - 1];
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    if (!latest) return;
    mapRef.current?.animateToRegion(
      {
        ...latest,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      },
      300,
    );
  }, [latest?.latitude, latest?.longitude]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        initialRegion={initialRegion}
        mapType="none"
        style={StyleSheet.absoluteFill}
        showsCompass
        showsScale
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />
        {coordinates.length > 1 && (
          <Polyline coordinates={coordinates} strokeColor={colors.green} strokeWidth={5} />
        )}
        {latest && (
          <Marker coordinate={latest} title="Current position">
            <View style={styles.marker}>
              <MaterialCommunityIcons name="bike" size={15} color={colors.forest} />
            </View>
          </Marker>
        )}
      </MapView>
      {coordinates.length === 0 && (
        <View pointerEvents="none" style={styles.mapHint}>
          <MaterialCommunityIcons name="crosshairs-gps" size={16} color={colors.forest} />
          <Text style={styles.mapHintText}>Your route appears after location lock</Text>
        </View>
      )}
      <View pointerEvents="none" style={styles.attribution}>
        <Text style={styles.attributionText}>© OpenStreetMap contributors</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 245,
    marginBottom: 11,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: "#e7f0e2",
  },
  mapHint: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    alignSelf: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 8,
    backgroundColor: "rgba(248,252,247,0.92)",
  },
  mapHintText: {
    color: colors.forest,
    fontFamily: fonts.bold,
    fontSize: 10,
  },
  attribution: {
    position: "absolute",
    right: 5,
    bottom: 5,
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.88)",
  },
  attributionText: { color: "#36463a", fontSize: 7 },
  marker: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 16,
    backgroundColor: colors.lime,
  },
});
