import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText, EmptyState, Page, PeriodSelector, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";
import { useCykel } from "@/context/app-context";

export default function ImpactScreen() {
  const router = useRouter();
  const {
    period,
    setPeriod,
    periodRides,
    periodDistance,
    periodLabel,
    formatDistance,
    hasAssumptions,
    litresSaved,
    co2Avoided,
    moneySaved,
  } = useCykel();

  return (
    <Page>
      <ScreenHeading
        eyebrow="THE DIFFERENCE YOU MAKE"
        title="Your impact"
        description="Estimated direct fuel savings from your saved journeys."
      />
      <PeriodSelector value={period} onChange={setPeriod} />
      {periodRides.length === 0 ? (
        <EmptyState
          icon="leaf"
          title={`No journeys ${period === "lifetime" ? "recorded yet" : `this ${period}`}`}
          description="Record a bike ride or walk first. Then add your vehicle and fuel assumptions in Profile to see estimates."
          action={
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/track")}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            >
              <AppText style={styles.actionText}>Track your first journey</AppText>
              <MaterialCommunityIcons name="arrow-right" size={16} color={colors.lime} />
            </Pressable>
          }
        />
      ) : (
        <>
          <View style={styles.totalPanel}>
            <View style={styles.leafIcon}>
              <MaterialCommunityIcons name="leaf" size={20} color={colors.lime} />
            </View>
            <View style={styles.totalCopy}>
              <AppText style={styles.totalLabel}>Distance recorded · {periodLabel.toLowerCase()}</AppText>
              <AppText style={styles.totalDistance}>{formatDistance(periodDistance)}</AppText>
            </View>
            <AppText style={styles.rideCount}>
              {periodRides.length} {periodRides.length === 1 ? "journey" : "journeys"}
            </AppText>
          </View>
          {hasAssumptions ? (
            <View style={styles.results}>
              <ImpactMetric label="Gasoline avoided" value={`${litresSaved?.toFixed(2)} L`} />
              <ImpactMetric label="CO₂ avoided" value={`${co2Avoided?.toFixed(2)} kg`} />
              <ImpactMetric label="Fuel cost avoided" value={`${moneySaved?.toFixed(2)}`} last />
            </View>
          ) : (
            <EmptyState
              icon="cog-outline"
              title="Add your vehicle assumptions"
              description="Choose whether these journeys replaced car trips, then enter fuel economy, fuel price, and an emissions factor."
              action={
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/profile")}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                >
                  <AppText style={styles.actionText}>Set up estimates</AppText>
                  <MaterialCommunityIcons name="arrow-right" size={16} color={colors.lime} />
                </Pressable>
              }
            />
          )}
        </>
      )}
      <View style={styles.method}>
        <AppText style={styles.methodTitle}>How these estimates work</AppText>
        <AppText style={styles.methodCopy}>
          Fuel saved = replaced car distance × vehicle fuel economy ÷ 100. CO₂ avoided = fuel saved × emissions factor. Money saved = fuel saved × fuel price. Journey duration is used for average speed, not fuel saved. These estimates cover direct fuel emissions, not full lifecycle savings.
        </AppText>
      </View>
    </Page>
  );
}

function ImpactMetric({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.metric, last && styles.metricLast]}>
      <AppText style={styles.metricLabel}>{label}</AppText>
      <AppText style={styles.metricValue}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  actionButton: { marginTop: 11, flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { color: colors.lime, fontFamily: fonts.bold, fontSize: 11 },
  pressed: { opacity: 0.72 },
  totalPanel: {
    minHeight: 75,
    marginBottom: 13,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  leafIcon: {
    width: 37,
    height: 37,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: colors.raisedSoft,
  },
  totalCopy: { flex: 1, gap: 3 },
  totalLabel: { color: colors.muted, fontSize: 9 },
  totalDistance: { fontFamily: fonts.extraBold, fontSize: 16 },
  rideCount: { color: colors.muted, fontSize: 9 },
  results: {
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  metric: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  metricLast: { borderBottomWidth: 0 },
  metricLabel: { color: colors.muted, fontSize: 11 },
  metricValue: { fontFamily: fonts.bold, fontSize: 12 },
  method: { marginTop: 18, gap: 6 },
  methodTitle: { fontFamily: fonts.bold, fontSize: 11 },
  methodCopy: { color: colors.muted, fontSize: 10, lineHeight: 16 },
});
