import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { AppText, EmptyState, Page, ScreenHeading } from "@/components/ui";
import { colors, fonts } from "@/theme";

export default function CommunityScreen() {
  return (
    <Page>
      <ScreenHeading
        eyebrow="BETTER TOGETHER"
        title="Community"
        description="Local journeys can add up to citywide change."
      />
      <EmptyState
        icon="account-group-outline"
        title="No community data yet"
        description="City totals and group challenges will appear when a community data source is connected. Your location is not shared from this app."
      />
      <View style={styles.note}>
        <MaterialCommunityIcons name="leaf" size={18} color={colors.lime} />
        <AppText style={styles.noteText}>
          Individual journeys stay on this device during this preview.
        </AppText>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: "rgba(11,47,27,0.58)",
  },
  noteText: { flex: 1, color: colors.muted, fontFamily: fonts.medium, fontSize: 10 },
});
