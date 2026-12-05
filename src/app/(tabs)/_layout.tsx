import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { AppHeader, BottomNavigation } from "@/components/app-shell";
import { colors } from "@/theme";

export default function TabsLayout() {
  return (
    <View style={styles.shell}>
      <AppHeader />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: colors.forest },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="track" />
        <Stack.Screen name="routes" />
        <Stack.Screen name="impact" />
        <Stack.Screen name="community" />
        <Stack.Screen name="profile" />
      </Stack>
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.forest,
  },
});
