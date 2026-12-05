import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { NativeJourneyMap } from "@/components/native-journey-map";
import { AppText, Icon, Page, PrimaryButton, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";
import { formatDuration, useCykel } from "@/context/app-context";

export default function TrackScreen() {
  const {
    trackStatus,
    journeyMode,
    setJourneyMode,
    locationError,
    journeySaveError,
    journeySaving,
    distanceKm,
    elapsedSeconds,
    routePoints,
    lastRide,
    unit,
    distanceInSelectedUnit,
    formatDistance,
    startJourney,
    pauseJourney,
    stopJourney,
    retrySaveJourney,
    discardJourney,
  } = useCykel();

  const isComplete = trackStatus === "complete";
  const isRecording = trackStatus === "recording";
  const isSaving = trackStatus === "saving";
  const canResume = trackStatus === "paused" || (trackStatus === "error" && routePoints.length > 0);
  const pickerDisabled =
    trackStatus === "locating" ||
    trackStatus === "recording" ||
    (routePoints.length > 0 && trackStatus !== "complete" && trackStatus !== "idle");
  const averageSpeed = elapsedSeconds > 0 ? distanceKm / (elapsedSeconds / 3600) : 0;
  const title = isComplete
    ? "Journey complete"
    : journeyMode === "bike"
      ? "Track a bike ride"
      : "Track a walk";

  return (
    <Page>
      <ScreenHeading
        eyebrow="GPS JOURNEY TRACKER"
        title={title}
        description={
          isRecording
            ? "Your location is being recorded on this device."
            : "Start when you’re ready. Location access is requested only when you begin."
        }
      />

      <View style={styles.modePicker} accessibilityRole="radiogroup">
        {(["bike", "walk"] as const).map((mode) => {
          const selected = journeyMode === mode;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: pickerDisabled }}
              disabled={pickerDisabled}
              key={mode}
              onPress={() => setJourneyMode(mode)}
              style={[styles.modeButton, selected && styles.modeButtonSelected]}
            >
              <Icon name={mode === "bike" ? "bike" : "walk"} size={17} color={selected ? colors.lime : colors.muted} />
              <AppText style={[styles.modeLabel, selected && styles.modeLabelSelected]}>
                {mode === "bike" ? "Bike" : "Walk"}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <NativeJourneyMap coordinates={routePoints} />

      <View style={[styles.statusRow, isRecording && styles.statusRecording]}>
        <View
          style={[
            styles.statusDot,
            isRecording && styles.statusDotRecording,
            trackStatus === "error" && styles.statusDotError,
          ]}
        />
        <AppText style={styles.statusText}>
          {trackStatus === "recording"
            ? "Recording journey"
            : trackStatus === "locating"
              ? "Finding your location…"
              : isSaving
                ? "Saving journey to your account…"
              : trackStatus === "paused"
                ? "Journey paused"
                : isComplete
                  ? journeySaveError
                    ? "Journey tracked, but not saved"
                    : "Journey saved to your account"
                  : trackStatus === "error"
                    ? "Location needs attention"
                    : "Ready when you are"}
        </AppText>
        {isRecording && <AppText style={styles.statusTime}>{formatDuration(elapsedSeconds)}</AppText>}
        {(trackStatus === "locating" || isSaving) && (
          <ActivityIndicator size="small" color={colors.lime} />
        )}
      </View>

      {locationError.length > 0 && (
        <View style={styles.errorPanel} accessibilityRole="alert">
          <MaterialCommunityIcons name="alert-circle-outline" size={19} color="#ff9b8e" />
          <AppText style={styles.errorText}>{locationError}</AppText>
        </View>
      )}
      {journeySaveError.length > 0 && (
        <View style={styles.saveErrorPanel} accessibilityRole="alert">
          <AppText style={styles.errorText}>
            This journey is still on this device. {journeySaveError}
          </AppText>
        </View>
      )}

      <View style={styles.metrics} accessibilityLabel="Current journey metrics">
        <Metric label="Distance" value={formatDistance(distanceKm, 2)} />
        <Metric label="Moving time" value={formatDuration(elapsedSeconds)} />
        <Metric
          label="Avg. speed"
          value={averageSpeed > 0 ? `${distanceInSelectedUnit(averageSpeed).toFixed(1)} ${unit}/h` : `— ${unit}/h`}
          last
        />
      </View>

      {isComplete && lastRide && (
        <View style={styles.successPanel} accessibilityRole="summary">
          <View style={styles.successIcon}>
            <MaterialCommunityIcons name="check" size={18} color={colors.forest} />
          </View>
          <View style={styles.successCopy}>
            <AppText style={styles.successTitle}>
              {journeySaveError ? "Journey not saved to your account" : "Journey saved to your account"}
            </AppText>
            <AppText style={styles.successDescription}>
              {formatDistance(lastRide.distanceKm)} · {formatDuration(lastRide.durationSeconds)}
            </AppText>
          </View>
        </View>
      )}

      <View style={styles.controls}>
        {(trackStatus === "idle" || isComplete) && (
          journeySaveError ? (
            <PrimaryButton
              title={journeySaving ? "Saving journey..." : "Retry saving journey"}
              icon="refresh"
              variant="lime"
              onPress={() => void retrySaveJourney()}
              disabled={journeySaving}
              style={styles.fullButton}
            />
          ) : (
            <PrimaryButton
              title={isComplete ? "Track another journey" : `Start ${journeyMode === "bike" ? "bike ride" : "walk"}`}
              icon={journeyMode === "bike" ? "bike" : "walk"}
              variant="lime"
              onPress={
                isComplete
                  ? () => {
                      discardJourney();
                      void startJourney();
                    }
                  : () => void startJourney()
              }
              style={styles.fullButton}
            />
          )
        )}
        {trackStatus === "locating" && (
          <View style={[styles.locatingButton, styles.fullButton]}>
            <ActivityIndicator color={colors.forest} size="small" />
            <AppText style={styles.locatingText}>Finding your location</AppText>
          </View>
        )}
        {isRecording && (
          <View style={styles.controlPair}>
            <PrimaryButton
              title="Pause"
              icon="pause"
              variant="outline"
              onPress={pauseJourney}
              style={styles.controlButton}
            />
            <PrimaryButton
              title="End journey"
              icon="stop"
              variant="danger"
              onPress={stopJourney}
              style={styles.controlButton}
            />
          </View>
        )}
        {isSaving && (
          <View style={[styles.locatingButton, styles.fullButton]}>
            <ActivityIndicator color={colors.forest} size="small" />
            <AppText style={styles.locatingText}>Saving journey to your account</AppText>
          </View>
        )}
        {(trackStatus === "paused" || trackStatus === "error") && (
          <View style={styles.controlPair}>
            <PrimaryButton
              title={canResume ? "Resume" : "Try again"}
              icon={journeyMode === "bike" ? "bike" : "walk"}
              variant="lime"
              onPress={() => void startJourney()}
              style={styles.controlButton}
            />
            <PrimaryButton
              title="Discard"
              icon="close"
              variant="outline"
              onPress={discardJourney}
              style={styles.controlButton}
            />
          </View>
        )}
      </View>
      <AppText style={styles.finePrint}>
        For a reliable GPS trace, keep this screen open while you ride.
      </AppText>
    </Page>
  );
}

function Metric({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.metric, last && styles.metricLast]}>
      <AppText style={styles.metricLabel}>{label}</AppText>
      <AppText style={styles.metricValue}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  modePicker: {
    marginBottom: 11,
    padding: 3,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  modeButton: {
    minHeight: 36,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 7,
  },
  modeButtonSelected: { backgroundColor: colors.raisedSoft },
  modeLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10 },
  modeLabelSelected: { color: colors.text, fontFamily: fonts.bold },
  statusRow: {
    minHeight: 36,
    marginHorizontal: 1,
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusRecording: { paddingHorizontal: 2 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.quiet },
  statusDotRecording: { backgroundColor: colors.lime },
  statusDotError: { backgroundColor: "#ff9b8e" },
  statusText: { flex: 1, color: colors.muted, fontSize: 11 },
  statusTime: { color: colors.text, fontFamily: fonts.bold, fontSize: 11 },
  errorPanel: {
    marginBottom: 10,
    padding: 11,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(255,155,142,0.3)",
    borderRadius: 10,
    backgroundColor: "rgba(98,34,32,0.3)",
  },
  saveErrorPanel: {
    marginBottom: 10,
    padding: 11,
    borderWidth: 1,
    borderColor: "rgba(255,155,142,0.3)",
    borderRadius: 10,
    backgroundColor: "rgba(98,34,32,0.3)",
  },
  errorText: { flex: 1, color: "#ffd1c9", fontSize: 10, lineHeight: 15 },
  metrics: {
    minHeight: 72,
    marginBottom: 15,
    paddingVertical: 11,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: "rgba(11,47,27,0.58)",
  },
  metric: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
  },
  metricLast: { borderRightWidth: 0 },
  metricLabel: { color: colors.muted, fontSize: 9 },
  metricValue: { fontFamily: fonts.bold, fontSize: 13 },
  successPanel: {
    marginBottom: 13,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(196,229,140,0.32)",
    borderRadius: 12,
    backgroundColor: "rgba(23,69,43,0.72)",
  },
  successIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.lime,
  },
  successCopy: { flex: 1, gap: 3 },
  successTitle: { fontFamily: fonts.bold, fontSize: 11 },
  successDescription: { color: colors.muted, fontSize: 10 },
  controls: { marginTop: 1 },
  fullButton: { width: "100%" },
  controlPair: { flexDirection: "row", gap: 10 },
  controlButton: { flex: 1 },
  locatingButton: {
    minHeight: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 11,
    backgroundColor: colors.lime,
  },
  locatingText: { color: colors.forest, fontFamily: fonts.bold, fontSize: 12 },
  finePrint: { marginTop: 12, color: colors.quiet, fontSize: 9, lineHeight: 14, textAlign: "center" },
});
