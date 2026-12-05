import { MaterialCommunityIcons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import type { Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts } from "@/theme";

const tabs = [
  { href: "/", title: "Home", icon: "home-variant-outline" },
  { href: "/track", title: "Track", icon: "bike" },
  { href: "/routes", title: "Routes", icon: "map-marker-path" },
  { href: "/impact", title: "Impact", icon: "leaf" },
  { href: "/community", title: "Community", icon: "account-group-outline" },
  { href: "/profile", title: "Profile", icon: "account-outline" },
] as const satisfies readonly {
  href: string;
  title: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[];

export function AppHeader() {
  const router = useRouter();

  return (
    <SafeAreaView edges={["top"]} style={styles.headerSafeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cykel home"
          onPress={() => router.replace("/")}
          style={({ pressed }) => [styles.brand, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="bike" size={27} color={colors.leaf} />
          <Text style={styles.brandText}>cykel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile and settings"
          onPress={() => router.push("/profile")}
          style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="account-outline" size={19} color={colors.text} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [barWidth, setBarWidth] = useState(0);
  const activeTab = Math.max(
    0,
    tabs.findIndex((tab) => tab.href === pathname),
  );
  const tabWidth = Math.max(0, barWidth - 14) / tabs.length;
  const indicatorX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (tabWidth <= 0) return;
    Animated.spring(indicatorX, {
      toValue: activeTab * tabWidth,
      stiffness: 340,
      damping: 30,
      mass: 0.8,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [activeTab, indicatorX, tabWidth]);

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={styles.navigationSafeArea}
    >
      <View
        style={styles.navigation}
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeIndicator,
              {
                width: tabWidth,
                transform: [{ translateX: indicatorX }],
              },
            ]}
          />
        )}
        {tabs.map((tab, index) => {
          const active = activeTab === index;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={tab.title}
              accessibilityState={{ selected: active }}
              key={tab.href}
              onPress={() => {
                if (!active) router.replace(tab.href as Href);
              }}
              style={({ pressed }) => [
                styles.navigationItem,
                pressed && styles.pressed,
              ]}
            >
              <MaterialCommunityIcons
                name={tab.icon}
                size={19}
                color={active ? colors.lime : colors.muted}
              />
              <Text style={[styles.navigationLabel, active && styles.navigationLabelActive]}>
                {tab.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerSafeArea: { backgroundColor: colors.forest },
  header: {
    height: 56,
    paddingHorizontal: 21,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 7 },
  brandText: {
    color: colors.text,
    fontFamily: fonts.extraBold,
    fontSize: 21,
    letterSpacing: -1.1,
  },
  profileButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#42644a",
    borderRadius: 20,
    backgroundColor: colors.raised,
  },
  navigationSafeArea: {
    backgroundColor: colors.forest,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.18)",
  },
  navigation: {
    height: 65,
    paddingHorizontal: 7,
    flexDirection: "row",
    alignItems: "center",
  },
  activeIndicator: {
    position: "absolute",
    top: 5,
    bottom: 5,
    left: 7,
    borderRadius: 10,
    backgroundColor: colors.raisedSoft,
  },
  navigationItem: {
    height: 55,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: 9,
  },
  navigationLabel: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 8,
  },
  navigationLabelActive: { color: colors.lime, fontFamily: fonts.bold },
  pressed: { opacity: 0.72 },
});
