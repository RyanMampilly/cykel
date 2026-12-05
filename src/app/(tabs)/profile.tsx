import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Switch, StyleSheet, View } from "react-native";
import { AppText, Field, Page, PrimaryButton, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";
import { useCykel } from "@/context/app-context";
import { useAuth } from "@/context/auth-context";
import { updateProfile } from "@/api/profiles";

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [savingAssumptions, setSavingAssumptions] = useState(false);
  const [assumptionSaveError, setAssumptionSaveError] = useState("");
  const [assumptionSaveNotice, setAssumptionSaveNotice] = useState("");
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
    profileUsername,
    databaseLoading,
    databaseError,
    reloadDatabaseData,
  } = useCykel();

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Unable to sign out. Please try again.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  async function saveAssumptions() {
    setAssumptionSaveError("");
    setAssumptionSaveNotice("");
    if (!session) {
      setAssumptionSaveError("Sign in again before saving your assumptions.");
      return;
    }

    const values = {
      vehicle_efficiency_l_per_100km: Number(fuelEconomy),
      fuel_price_per_liter: Number(fuelPrice),
      emissions_factor_kg_per_l: Number(emissionsFactor),
    };
    if (Object.values(values).some((value) => !Number.isFinite(value) || value <= 0)) {
      setAssumptionSaveError("Enter a positive value for all three impact assumptions.");
      return;
    }

    setSavingAssumptions(true);
    try {
      const profile = await updateProfile(session.user.id, values);
      setFuelEconomy(String(profile.vehicle_efficiency_l_per_100km ?? values.vehicle_efficiency_l_per_100km));
      setFuelPrice(String(profile.fuel_price_per_liter ?? values.fuel_price_per_liter));
      setEmissionsFactor(String(profile.emissions_factor_kg_per_l ?? values.emissions_factor_kg_per_l));
      setAssumptionSaveNotice("Impact assumptions saved to your account.");
    } catch (error) {
      setAssumptionSaveError(
        error instanceof Error ? error.message : "Unable to save assumptions. Please try again.",
      );
    } finally {
      setSavingAssumptions(false);
    }
  }

  return (
    <Page>
      <ScreenHeading
        eyebrow="YOUR PREFERENCES"
        title="Profile & settings"
        description="Your account, units, and assumptions used in journey summaries."
      />

      <View style={styles.section}>
        <SectionHeading
          icon="account-circle-outline"
          title={profileUsername ? `Hello, ${profileUsername}` : "Your account"}
          description={session?.user.email ?? ""}
        />
        <PrimaryButton
          title={signingOut ? "Signing out..." : "Sign out"}
          icon="logout"
          variant="outline"
          onPress={() => void handleSignOut()}
          disabled={signingOut}
          style={styles.signOutButton}
        />
        {signOutError ? (
          <AppText accessibilityRole="alert" style={styles.errorText}>
            {signOutError}
          </AppText>
        ) : null}
      </View>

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
          description="Default estimates are saved at sign-in. Adjust them here to match your car and local fuel price."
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
          onChangeText={(value) => {
            setFuelEconomy(value);
            setAssumptionSaveNotice("");
          }}
          placeholder="e.g. 8.5"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <Field
          label="Fuel price"
          hint="per litre, in your currency"
          value={fuelPrice}
          onChangeText={(value) => {
            setFuelPrice(value);
            setAssumptionSaveNotice("");
          }}
          placeholder="e.g. 1.60"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <Field
          label="Gasoline emissions factor"
          hint="kg CO₂ / L"
          value={emissionsFactor}
          onChangeText={(value) => {
            setEmissionsFactor(value);
            setAssumptionSaveNotice("");
          }}
          placeholder="Enter your chosen factor"
          keyboardType="decimal-pad"
          autoCorrect={false}
        />
        <PrimaryButton
          title={savingAssumptions ? "Saving assumptions..." : "Save assumptions"}
          icon="content-save-outline"
          onPress={() => void saveAssumptions()}
          disabled={savingAssumptions}
          style={styles.saveAssumptionsButton}
        />
        {assumptionSaveError ? (
          <AppText accessibilityRole="alert" style={styles.errorText}>
            {assumptionSaveError}
          </AppText>
        ) : null}
        {assumptionSaveNotice ? (
          <AppText style={styles.successText}>{assumptionSaveNotice}</AppText>
        ) : null}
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
          {databaseLoading
            ? "Loading your saved journeys and profile from your account..."
            : databaseError
              ? "Account data could not be fully loaded or saved. Review the error and retry."
              : "Saved journeys and profile assumptions are read from your account. The car-replacement choice applies for this session."}
        </AppText>
      </View>
      {databaseError ? (
        <>
          <AppText accessibilityRole="alert" style={styles.errorText}>
            {databaseError}
          </AppText>
          <PrimaryButton
            title="Retry loading account data"
            icon="refresh"
            variant="outline"
            onPress={reloadDatabaseData}
            style={styles.retryButton}
          />
        </>
      ) : null}
    </Page>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: "ruler" | "leaf" | "bike" | "account-circle-outline";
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
  signOutButton: { marginTop: 13 },
  errorText: { marginTop: 9, color: "#ffb8ae", fontSize: 10, lineHeight: 15 },
  successText: { marginTop: 9, color: colors.leaf, fontSize: 10, lineHeight: 15 },
  saveAssumptionsButton: { marginTop: 15 },
  sessionNote: {
    marginTop: 1,
    paddingHorizontal: 2,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  retryButton: { marginTop: 14 },
  sessionText: { flex: 1, color: colors.quiet, fontSize: 9, lineHeight: 14 },
});
