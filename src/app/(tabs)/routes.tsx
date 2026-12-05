import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText, Field, Page, PrimaryButton, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";

export default function RoutesScreen() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [routeError, setRouteError] = useState("");

  function searchRoutes() {
    if (!origin.trim() || !destination.trim()) {
      setRouteError("Enter both a starting point and destination to search.");
      return;
    }
    setRouteError(
      "Route search is unavailable in this preview. A cycling directions service is needed to verify bike-friendly routes.",
    );
  }

  return (
    <Page>
      <ScreenHeading
        eyebrow="PLAN A GREENER TRIP"
        title="Explore routes"
        description="Find a calmer way through your city."
      />
      <View style={styles.form}>
        <Field
          label="Starting point"
          value={origin}
          onChangeText={(value) => {
            setOrigin(value);
            setRouteError("");
          }}
          placeholder="Enter a starting location"
          autoCapitalize="words"
          returnKeyType="next"
        />
        <View style={styles.connector} />
        <Field
          label="Destination"
          value={destination}
          onChangeText={(value) => {
            setDestination(value);
            setRouteError("");
          }}
          placeholder="Where are you headed?"
          autoCapitalize="words"
          returnKeyType="search"
          onSubmitEditing={searchRoutes}
        />
        <PrimaryButton
          title="Find a bike route"
          icon="map-marker-path"
          onPress={searchRoutes}
          style={styles.searchButton}
        />
      </View>

      {routeError ? (
        <View style={styles.errorCard} accessibilityRole="alert">
          <View style={styles.warningIcon}>
            <MaterialCommunityIcons name="alert-outline" size={18} color={colors.lime} />
          </View>
          <View style={styles.errorCopy}>
            <AppText style={styles.errorTitle}>
              {origin.trim() && destination.trim() ? "Route service not connected" : "Add both locations"}
            </AppText>
            <AppText style={styles.errorDescription}>{routeError}</AppText>
          </View>
        </View>
      ) : (
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <MaterialCommunityIcons name="map-marker-path" size={22} color={colors.lime} />
          </View>
          <AppText style={styles.infoTitle}>Bike-friendly routes, coming up</AppText>
          <AppText style={styles.infoDescription}>
            Connect a cycling directions provider to display bike lanes, paths, and green-space options here.
          </AppText>
        </View>
      )}
      <AppText style={styles.finePrint}>
        Live directions and bike-lane data require a route provider.
      </AppText>
    </Page>
  );
}

const styles = StyleSheet.create({
  form: {
    marginBottom: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "rgba(11,47,27,0.64)",
  },
  connector: {
    width: 1,
    height: 13,
    marginLeft: 17,
    backgroundColor: colors.quiet,
  },
  searchButton: { width: "100%", marginTop: 16 },
  errorCard: {
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  warningIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.raisedSoft,
  },
  errorCopy: { flex: 1, gap: 5 },
  errorTitle: { fontFamily: fonts.bold, fontSize: 12 },
  errorDescription: { color: colors.muted, fontSize: 10, lineHeight: 15 },
  infoCard: {
    minHeight: 178,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: "rgba(11,47,27,0.6)",
  },
  infoIcon: {
    width: 42,
    height: 42,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.raisedSoft,
  },
  infoTitle: { fontFamily: fonts.bold, fontSize: 13, textAlign: "center" },
  infoDescription: {
    maxWidth: 290,
    marginTop: 5,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
  },
  finePrint: { marginTop: 14, color: colors.quiet, fontSize: 9, textAlign: "center" },
});
