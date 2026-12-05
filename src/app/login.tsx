import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { AppText, Field, Page, PrimaryButton } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { colors, fonts } from "@/theme";

type AuthMode = "sign-in" | "sign-up";

export default function LoginScreen() {
  const router = useRouter();
  const { session, isLoading, initializationError, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (session) router.replace("/");
  }, [router, session]);

  async function submit() {
    setErrorMessage("");
    setNotice("");
    const normalizedEmail = email.trim();
    const normalizedUsername = username.trim();

    if (!normalizedEmail || !password) {
      setErrorMessage("Enter your email and password to continue.");
      return;
    }
    if (mode === "sign-up" && !normalizedUsername) {
      setErrorMessage("Choose a username to create your account.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "sign-in") {
        await signIn(normalizedEmail, password);
      } else {
        const hasSession = await signUp(normalizedEmail, normalizedUsername, password);
        if (!hasSession) {
          setNotice("Account created. Check your email to confirm your address, then sign in.");
          setMode("sign-in");
        }
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to authenticate. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const signingUp = mode === "sign-up";

  return (
    <Page>
      <View style={styles.page}>
        <View style={styles.brand}>
          <MaterialCommunityIcons name="bike" size={25} color={colors.leaf} />
          <AppText style={styles.brandWordmark}>cykel</AppText>
        </View>
        <AppText style={styles.eyebrow}>CYKEL ACCOUNT</AppText>
        <AppText style={styles.title}>
          {signingUp ? "Join the ride." : "Welcome back."}
        </AppText>
        <AppText style={styles.description}>
          {signingUp
            ? "Create an account to keep your journeys and impact together."
            : "Sign in to see your saved journeys and personal impact."}
        </AppText>

        <View style={styles.form}>
          <View pointerEvents="none" style={styles.glassTexture}>
            <View style={styles.glassEdge} />
            <View style={[styles.glassLine, styles.glassLineFirst]} />
            <View style={[styles.glassLine, styles.glassLineSecond]} />
          </View>
          <View style={styles.modeSwitch} accessibilityRole="tablist">
            {(["sign-in", "sign-up"] as const).map((option) => {
              const selected = mode === option;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  key={option}
                  onPress={() => {
                    setMode(option);
                    setErrorMessage("");
                    setNotice("");
                  }}
                  style={[styles.modeButton, selected && styles.modeButtonSelected]}
                >
                  <AppText style={[styles.modeText, selected && styles.modeTextSelected]}>
                    {option === "sign-in" ? "Sign in" : "Create account"}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            autoCorrect={false}
            editable={!submitting}
          />
          {signingUp && (
            <Field
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Your name in Cykel"
              autoCapitalize="none"
              autoComplete="username"
              textContentType="username"
              autoCorrect={false}
              editable={!submitting}
            />
          )}
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            autoComplete={signingUp ? "new-password" : "current-password"}
            textContentType={signingUp ? "newPassword" : "password"}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!submitting}
            returnKeyType="go"
            onSubmitEditing={() => void submit()}
          />

          {Boolean(errorMessage || initializationError) && (
            <AppText accessibilityRole="alert" style={styles.error}>
              {errorMessage || `Could not restore your session: ${initializationError}`}
            </AppText>
          )}
          {notice ? <AppText style={styles.notice}>{notice}</AppText> : null}

          <PrimaryButton
            title={submitting ? "Please wait..." : signingUp ? "Create account" : "Sign in"}
            icon={signingUp ? "account-plus-outline" : "login"}
            onPress={() => void submit()}
            disabled={submitting || isLoading}
            style={styles.submitButton}
          />
          {submitting && (
            <ActivityIndicator style={styles.spinner} color={colors.lime} />
          )}
        </View>

        <AppText style={styles.privacy}>
          Your account data is private to you and protected by database access policies.
        </AppText>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingVertical: 28,
  },
  brand: {
    marginBottom: 26,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  brandWordmark: {
    color: colors.text,
    fontFamily: fonts.extraBold,
    fontSize: 21,
    letterSpacing: -1.1,
  },
  eyebrow: {
    color: colors.leaf,
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  title: {
    marginTop: 7,
    color: colors.text,
    fontFamily: fonts.extraBold,
    fontSize: 32,
    letterSpacing: -1,
  },
  description: {
    maxWidth: 310,
    marginTop: 7,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  form: {
    position: "relative",
    marginTop: 27,
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)",
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.045)",
    overflow: "hidden",
  },
  glassTexture: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.018)",
  },
  glassEdge: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  glassLine: {
    position: "absolute",
    left: 18,
    right: 18,
    height: StyleSheet.hairlineWidth,
  },
  glassLineFirst: {
    top: 34,
    backgroundColor: "rgba(255,255,255,0.035)",
  },
  glassLineSecond: {
    top: 70,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  modeSwitch: {
    padding: 3,
    flexDirection: "row",
    borderRadius: 9,
    backgroundColor: colors.forestDeep,
  },
  modeButton: {
    minHeight: 36,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
  },
  modeButtonSelected: { backgroundColor: colors.raisedSoft },
  modeText: { color: colors.muted, fontFamily: fonts.medium, fontSize: 10 },
  modeTextSelected: { color: colors.text, fontFamily: fonts.bold },
  error: {
    marginTop: 13,
    color: "#ffb8ae",
    fontSize: 11,
    lineHeight: 16,
  },
  notice: {
    marginTop: 13,
    color: colors.leaf,
    fontSize: 11,
    lineHeight: 16,
  },
  submitButton: { marginTop: 19 },
  spinner: { marginTop: 12 },
  privacy: {
    maxWidth: 300,
    marginTop: 20,
    color: colors.quiet,
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
  },
});
