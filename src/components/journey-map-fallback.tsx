import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui";
import { colors, fonts } from "@/theme";
import type { Coordinate } from "@/types";

export function JourneyMapFallback({ coordinates }: { coordinates: Coordinate[] }) {
  return (
    <View style={styles.container}>
      <View style={styles.message}>
        <View style={styles.icon}>
          <MaterialCommunityIcons name="map-outline" size={23} color={colors.lime} />
        </View>
        <AppText style={styles.title}>
          {coordinates.length > 0 ? "Route map available in Expo Go" : "Open Cykel in Expo Go to track a route"}
        </AppText>
        <AppText style={styles.copy}>
          {coordinates.length > 0
            ? "The interactive OpenStreetMap view is available in the native app."
            : "The interactive OpenStreetMap view and GPS tracking are available in the native app."}
        </AppText>
      </View>
      <AppText style={styles.attribution}>OpenStreetMap tiles · Native app</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 245,
    marginBottom: 11,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.raised,
  },
  message: { maxWidth: 285, alignItems: "center" },
  icon: {
    width: 43,
    height: 43,
    marginBottom: 11,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.raisedSoft,
  },
  title: { fontFamily: fonts.bold, fontSize: 12, textAlign: "center" },
  copy: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
  },
  attribution: {
    position: "absolute",
    right: 7,
    bottom: 6,
    color: colors.quiet,
    fontSize: 8,
  },
});
