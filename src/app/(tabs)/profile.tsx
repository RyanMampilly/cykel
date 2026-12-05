import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Switch, StyleSheet, View } from "react-native";
import { AppText, Field, Page, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";
import { useCykel } from "@/context/app-context";

export default function ProfileScreen() {
  const {
    unit,
    setUnit,
    fuelEconomy,
    setFuelEconomy,
    fuelPrice,
    setFuelPrice,
    emissionsFactor,
    setEmissionsFactor,
    assumeCarReplacement,
    setAssumeCarReplacement,
  } = useCykel();

  return (
    <Page>
      <ScreenHeading
        eyebrow="YOUR PREFERENCES"
        title="Profile & settings"
        description="Set the units and assumptions used in your journey summaries."
      />

      <View style={styles.section}>
        <SectionHeading icon="ruler" title="Distance units" description="Choose how distance and speed are shown." />
        <View style={styles.unitToggle} accessibilityRole="radiogroup">
          {(["km", "mi"] as const).map((value) => {
            const selected = unit === value;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                key={value}
                onPress={() => setUnit(value)}
                style={({ pressed }) => [
                  styles.unitOption,
                  selected && styles.unitOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <AppText
                  style={[styles.unitOptionText, selected && styles.unitOptionTextSelected]}
                >
                  {value === "km" ? "Kilometres" : "Miles"}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading
          icon="leaf"
          title="Impact assumptions"
          description="Estimates stay off until you provide your own inputs."
        />
        <View style={styles.switchRow}>
          <AppText style={styles.switchLabel}>
            Assume each recorded kilometre replaced a car trip
          </AppText>
          <Switch
            accessibilityLabel="Assume every recorded kilometre replaced a car trip"
            value={assumeCarReplacement}
            onValueChange={setAssumeCarReplacement}
            trackColor={{ false: "#45604b", true: "#638c42" }}
            thumbColor={assumeCarReplacement ? colors.lime : "#d4ded5"}
          />
        </View>
        <Field
          label="Vehicle fuel economy"
          hint="L / 100 km"
          value={fuelEconomy}
          onChangeText={setFuelEconomy}
          placeholder="e.g. 8.5"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <Field
          label="Fuel price"
          hint="per litre, in your currency"
          value={fuelPrice}
          onChangeText={setFuelPrice}
          placeholder="e.g. 1.60"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <Field
          label="Gasoline emissions factor"
          hint="kg CO₂ / L"
          value={emissionsFactor}
          onChangeText={setEmissionsFactor}
          placeholder="Enter your chosen factor"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <AppText style={styles.disclaimer}>
          Estimates cover direct fuel emissions, not vehicle manufacturing or other lifecycle effects.
        </AppText>
      </View>

      <View style={styles.section}>
        <SectionHeading
          icon="bike"
          title="E-bike analytics"
          description="Battery and energy readings aren’t connected yet."
        />
        <View style={styles.eBikePanel}>
          <MaterialCommunityIcons name="battery-medium" size={21} color={colors.lime} />
          <AppText style={styles.eBikeText}>
            Connect an e-bike or battery data source to show charge level, energy use, and trip range.
          </AppText>
        </View>
      </View>

      <View style={styles.sessionNote}>
        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.muted} />
        <AppText style={styles.sessionText}>
          Preview only. Journeys and preferences are kept in memory and reset when the app restarts.
        </AppText>
      </View>
    </Page>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: "ruler" | "leaf" | "bike";
  title: string;
  description: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionIcon}>
        <MaterialCommunityIcons name={icon} size={19} color={colors.lime} />
      </View>
      <View style={styles.sectionHeadingCopy}>
        <AppText style={styles.sectionTitle}>{title}</AppText>
        <AppText style={styles.sectionDescription}>{description}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 13,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: colors.raisedSoft,
  },
  sectionHeadingCopy: { flex: 1, gap: 2 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 12 },
  sectionDescription: { color: colors.muted, fontSize: 9, lineHeight: 14 },
  unitToggle: {
    marginTop: 13,
    padding: 3,
    flexDirection: "row",
    borderRadius: 9,
    backgroundColor: "rgba(8,35,19,0.6)",
  },
  unitOption: {
    minHeight: 36,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
  },
  unitOptionSelected: {
    backgroundColor: colors.raisedSoft,
  },
  unitOptionText: { color: colors.muted, fontSize: 10 },
  unitOptionTextSelected: { color: colors.text, fontFamily: fonts.bold },
  pressed: { opacity: 0.72 },
  switchRow: {
    marginTop: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  switchLabel: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  disclaimer: { marginTop: 12, color: colors.quiet, fontSize: 9, lineHeight: 14 },
  eBikePanel: {
    marginTop: 12,
    padding: 11,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    borderRadius: 10,
    backgroundColor: "rgba(8,35,19,0.44)",
  },
  eBikeText: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  sessionNote: {
    marginTop: 1,
    paddingHorizontal: 2,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  sessionText: { flex: 1, color: colors.quiet, fontSize: 9, lineHeight: 14 },
});
