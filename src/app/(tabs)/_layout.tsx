import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { AppHeader, BottomNavigation } from "@/components/app-shell";
import { useAuth } from "@/context/auth-context";
import { colors } from "@/theme";

export default function TabsLayout() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.lime} />
      </View>
    );
  }
  if (!session) return <Redirect href="/login" />;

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
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.forest,
  },
  shell: {
    flex: 1,
    backgroundColor: colors.forest,
  },
});
