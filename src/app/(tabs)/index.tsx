import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ActivityIndicator, ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { JourneySavingsChart } from "@/components/journey-savings-chart";
import { AppText, Icon, Page, PeriodSelector, PrimaryButton, SectionHeading } from "@/components/ui";
import { formatDuration, useCykel } from "@/context/app-context";
import { colors, fonts } from "@/theme";

export default function HomeScreen() {
  const router = useRouter();
  const {
    period,
    setPeriod,
    periodRides,
    periodLabel,
    fuelEconomy,
    hasAssumptions,
    litresSaved,
    rides,
    formatDistance,
    databaseLoading,
    accountDataLoaded,
    databaseError,
    reloadDatabaseData,
  } = useCykel();
  let gasValue = "-";
  let gasCaption = "Your account data is unavailable, so fuel savings can’t be calculated.";

  if (databaseLoading) {
    gasValue = "…";
    gasCaption = "Loading your saved journeys and impact assumptions.";
  } else if (accountDataLoaded) {
    if (litresSaved === null) {
      gasCaption = "Enable the car-replacement estimate in Profile to show fuel savings.";
    } else {
      gasValue = litresSaved.toFixed(2);
      gasCaption = `Estimated gasoline avoided ${periodLabel.toLowerCase()}.`;
    }
  }

  return (
    <Page>
      <View style={styles.intro}>
        <AppText style={styles.eyebrow}>YOUR JOURNEYS, YOUR IMPACT</AppText>
        <AppText style={styles.heroTitle}>Move more.{"\n"}Leave less behind.</AppText>
        <AppText style={styles.introCopy}>
          Every bike ride and walk is a better way to get there.
        </AppText>
      </View>

      <PeriodSelector value={period} onChange={setPeriod} />

      <ImageBackground
        source={require("../../../assets/images/gas-saved-mountains.jpg")}
        imageStyle={styles.gasImage}
        style={styles.gasCard}
      >
        <View style={styles.photoShade} />
        <View style={styles.gasPanel}>
          <AppText style={styles.cardEyebrow}>
            FUEL SAVED · {periodLabel.toUpperCase()}
          </AppText>
          <AppText style={styles.gasTitle}>Gas saved</AppText>
          <View style={styles.gasAmount}>
            <AppText style={styles.gasNumber}>{gasValue}</AppText>
            <AppText style={styles.gasUnit}>L</AppText>
          </View>
          <AppText style={styles.gasCaption}>{gasCaption}</AppText>
        </View>
      </ImageBackground>

      <ImageBackground
        source={require("../../../assets/images/start-journey-bike.jpg")}
        imageStyle={styles.journeyImage}
        style={styles.journeyCard}
      >
        <View style={styles.photoShade} />
        <View style={styles.journeyPanel}>
          <AppText style={styles.journeyTitle}>Ready to ride?</AppText>
          <AppText style={styles.journeyCopy}>
            Start a bike ride or walk and track your journey.
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/track")}
            style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="bike" size={18} color={colors.forest} />
            <AppText style={styles.startButtonText}>Start a journey</AppText>
            <MaterialCommunityIcons name="arrow-right" size={18} color={colors.forest} />
          </Pressable>
        </View>
      </ImageBackground>

      <View style={styles.historySection}>
        <SectionHeading
          eyebrow="YOUR ACTIVITY"
          title="Journey history"
          trailing={rides.length > 0 ? `${rides.length} ${rides.length === 1 ? "trip" : "trips"}` : undefined}
        />
        {databaseLoading ? (
          <View style={styles.databaseState}>
            <ActivityIndicator color={colors.lime} />
            <AppText style={styles.databaseStateText}>Loading saved journeys...</AppText>
          </View>
        ) : databaseError ? (
          <View style={styles.databaseError}>
            <AppText style={styles.databaseErrorTitle}>Account data needs attention</AppText>
            <AppText style={styles.databaseErrorText}>{databaseError}</AppText>
            <PrimaryButton
              title="Try again"
              icon="refresh"
              variant="outline"
              onPress={reloadDatabaseData}
              style={styles.retryButton}
            />
          </View>
        ) : (
          <>
            <JourneySavingsChart
              rides={periodRides}
              period={period}
              periodLabel={periodLabel}
              fuelEconomy={fuelEconomy}
              hasAssumptions={hasAssumptions}
            />
            {rides.length > 0 && (
              <View style={styles.journeyList}>
                {rides.map((ride, index) => (
                  <View
                    key={ride.id}
                    style={[styles.journeyRow, index === rides.length - 1 && styles.lastJourneyRow]}
                  >
                    <View style={styles.journeyType}>
                      <Icon
                        name={ride.mode === "bike" ? "bike" : "walk"}
                        size={18}
                        color={colors.lime}
                      />
                    </View>
                    <View style={styles.journeyCopyGroup}>
                      <AppText style={styles.rideName}>
                        {ride.mode === "bike" ? "Bike ride" : "Walk"}
                      </AppText>
                      <AppText style={styles.rideDate}>
                        {new Date(ride.recordedAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </AppText>
                    </View>
                    <View style={styles.rideResult}>
                      <AppText style={styles.rideDistance}>{formatDistance(ride.distanceKm)}</AppText>
                      <AppText style={styles.rideDate}>{formatDuration(ride.durationSeconds)}</AppText>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>

      <View style={styles.privacyNote}>
        <MaterialCommunityIcons name="map-marker-outline" size={15} color={colors.muted} />
        <AppText style={styles.privacyText}>Location is used only while you track a journey.</AppText>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 6, marginBottom: 19 },
  eyebrow: {
    marginBottom: 8,
    color: colors.leaf,
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.25,
  },
  heroTitle: {
    color: colors.text,
    fontFamily: fonts.extraBold,
    fontSize: 31,
    letterSpacing: -1.2,
    lineHeight: 36,
  },
  introCopy: { maxWidth: 295, marginTop: 9, color: colors.muted, fontSize: 13, lineHeight: 19 },
  gasCard: {
    minHeight: 250,
    marginBottom: 17,
    padding: 15,
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    borderRadius: 20,
    backgroundColor: colors.raised,
  },
  gasImage: { borderRadius: 19 },
  photoShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(7,28,18,0.34)",
  },
  gasPanel: {
    width: "88%",
    minHeight: 214,
    padding: 17,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.48)",
    borderRadius: 16,
    backgroundColor: "rgba(11,47,27,0.82)",
  },
  cardEyebrow: {
    marginBottom: 8,
    color: "#d9e8ae",
    fontFamily: fonts.extraBold,
    fontSize: 9,
    letterSpacing: 1.15,
  },
  gasTitle: { fontFamily: fonts.bold, fontSize: 16 },
  gasAmount: { marginTop: 1, flexDirection: "row", alignItems: "baseline", gap: 7 },
  gasNumber: {
    fontFamily: fonts.extraBold,
    fontSize: 66,
    letterSpacing: -3,
    lineHeight: 72,
  },
  gasUnit: { color: "#d3e2d4", fontFamily: fonts.bold, fontSize: 18 },
  gasCaption: { maxWidth: 220, color: "#d3e2d4", fontSize: 10, lineHeight: 15 },
  journeyCard: {
    marginBottom: 2,
    padding: 13,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.42)",
    borderRadius: 19,
    backgroundColor: colors.raised,
  },
  journeyImage: { borderRadius: 18 },
  journeyPanel: {
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.44)",
    borderRadius: 15,
    backgroundColor: "rgba(11,47,27,0.72)",
  },
  journeyTitle: { fontFamily: fonts.extraBold, fontSize: 19 },
  journeyCopy: { maxWidth: 240, marginTop: 4, color: "#d3e2d4", fontSize: 11, lineHeight: 16 },
  startButton: {
    minHeight: 44,
    marginTop: 15,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 11,
    backgroundColor: colors.lime,
  },
  startButtonText: { flex: 1, color: colors.forest, fontFamily: fonts.bold, fontSize: 12 },
  pressed: { opacity: 0.8 },
  historySection: { marginTop: 25 },
  journeyList: {
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.6)",
  },
  journeyRow: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  lastJourneyRow: { borderBottomWidth: 0 },
  journeyType: {
    width: 35,
    height: 35,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.raisedSoft,
  },
  journeyCopyGroup: { flex: 1, gap: 3 },
  rideName: { fontFamily: fonts.bold, fontSize: 11 },
  rideDate: { color: colors.quiet, fontSize: 9 },
  rideResult: { alignItems: "flex-end", gap: 3 },
  rideDistance: { fontFamily: fonts.bold, fontSize: 11 },
  privacyNote: {
    marginTop: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  privacyText: { color: colors.muted, fontSize: 9 },
  databaseState: {
    minHeight: 160,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  databaseStateText: { color: colors.muted, fontSize: 11 },
  databaseError: {
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,184,174,0.4)",
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  databaseErrorTitle: { fontFamily: fonts.bold, fontSize: 12 },
  databaseErrorText: { marginTop: 7, color: colors.muted, fontSize: 10, lineHeight: 15 },
  retryButton: { marginTop: 13 },
});
