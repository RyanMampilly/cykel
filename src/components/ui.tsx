import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from "react-native";
import type { Period } from "@/types";
import { colors, fonts } from "@/theme";

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function Icon({
  name,
  size = 20,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

export function AppText({
  style,
  ...props
}: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function ScreenHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.screenHeading}>
      <AppText style={styles.eyebrow}>{eyebrow}</AppText>
      <AppText style={styles.pageTitle}>{title}</AppText>
      <AppText style={styles.introCopy}>{description}</AppText>
    </View>
  );
}

export function PeriodSelector({
  value,
  onChange,
}: {
  value: Period;
  onChange: (period: Period) => void;
}) {
  const periods: { value: Period; label: string }[] = [
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "lifetime", label: "Lifetime" },
  ];

  return (
    <View style={styles.periodSelector} accessibilityRole="tablist">
      {periods.map((period) => {
        const selected = value === period.value;
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            key={period.value}
            onPress={() => onChange(period.value)}
            style={[styles.periodButton, selected && styles.periodButtonSelected]}
          >
            <AppText style={[styles.periodButtonText, selected && styles.periodButtonTextSelected]}>
              {period.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PrimaryButton({
  title,
  icon,
  onPress,
  variant = "primary",
  disabled = false,
  style,
}: {
  title: string;
  icon?: IconName;
  onPress: () => void;
  variant?: "primary" | "lime" | "outline" | "danger";
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const variantStyle = {
    primary: styles.buttonPrimary,
    lime: styles.buttonLime,
    outline: styles.buttonOutline,
    danger: styles.buttonDanger,
  }[variant];
  const textStyle =
    variant === "outline"
      ? styles.buttonOutlineText
      : variant === "primary" || variant === "danger"
        ? styles.buttonContrastText
        : styles.buttonFilledText;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      {icon && (
        <Icon
          name={icon}
          size={18}
          color={
            variant === "outline"
              ? colors.lime
              : variant === "primary" || variant === "danger"
                ? colors.white
                : colors.forest
          }
        />
      )}
      <AppText style={textStyle}>{title}</AppText>
    </Pressable>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={22} color={colors.lime} />
      </View>
      <AppText style={styles.emptyTitle}>{title}</AppText>
      <AppText style={styles.emptyDescription}>{description}</AppText>
      {action}
    </View>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  trailing,
}: {
  eyebrow?: string;
  title: string;
  trailing?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View>
        {eyebrow && <AppText style={[styles.eyebrow, styles.sectionEyebrow]}>{eyebrow}</AppText>}
        <AppText style={styles.sectionTitle}>{title}</AppText>
      </View>
      {trailing && <AppText style={styles.sectionTrailing}>{trailing}</AppText>}
    </View>
  );
}

export function Field({
  label,
  hint,
  style,
  wrapperStyle,
  ...props
}: TextInputProps & { label: string; hint?: string; wrapperStyle?: ViewStyle }) {
  return (
    <View style={[styles.field, wrapperStyle]}>
      <View style={styles.fieldLabelRow}>
        <AppText style={styles.fieldLabel}>{label}</AppText>
        {hint && <AppText style={styles.fieldHint}>{hint}</AppText>}
      </View>
      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel ?? label}
        style={[styles.fieldInput, style]}
        placeholderTextColor={colors.quiet}
        selectionColor={colors.lime}
      />
    </View>
  );
}

export const commonStyles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  muted: { color: colors.muted },
  quiet: { color: colors.quiet },
});

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  page: {
    flex: 1,
    backgroundColor: colors.forest,
  },
  pageContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 26,
  },
  screenHeading: {
    marginBottom: 20,
  },
  eyebrow: {
    marginBottom: 8,
    color: colors.leaf,
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.25,
  },
  pageTitle: {
    color: colors.text,
    fontFamily: fonts.extraBold,
    fontSize: 31,
    letterSpacing: -1,
    lineHeight: 37,
  },
  introCopy: {
    maxWidth: 300,
    marginTop: 9,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  periodSelector: {
    marginBottom: 16,
    padding: 4,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    backgroundColor: "rgba(11,47,27,0.65)",
  },
  periodButton: {
    minHeight: 35,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  periodButtonSelected: {
    backgroundColor: colors.raisedSoft,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  periodButtonText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 10,
  },
  periodButtonTextSelected: {
    color: colors.text,
    fontFamily: fonts.bold,
  },
  button: {
    minHeight: 45,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 11,
  },
  buttonPrimary: { backgroundColor: colors.green },
  buttonLime: { backgroundColor: colors.lime },
  buttonOutline: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)",
    backgroundColor: "rgba(11,47,27,0.4)",
  },
  buttonDanger: { backgroundColor: colors.danger },
  buttonFilledText: {
    color: colors.forest,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  buttonContrastText: {
    color: colors.white,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  buttonOutlineText: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  buttonDisabled: { opacity: 0.62 },
  emptyState: {
    minHeight: 170,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: "rgba(11,47,27,0.6)",
  },
  emptyIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: colors.raisedSoft,
  },
  emptyTitle: {
    marginTop: 12,
    fontFamily: fonts.bold,
    fontSize: 13,
    textAlign: "center",
  },
  emptyDescription: {
    maxWidth: 290,
    marginTop: 5,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
  },
  sectionHeading: {
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  sectionEyebrow: { marginBottom: 4 },
  sectionTitle: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 17,
  },
  sectionTrailing: {
    marginBottom: 2,
    color: colors.muted,
    fontSize: 10,
  },
  field: {
    marginTop: 13,
  },
  fieldLabelRow: {
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  fieldLabel: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  fieldHint: { color: colors.quiet, fontSize: 9 },
  fieldInput: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: "rgba(8,35,19,0.52)",
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 12,
  },
});
