import { useRouter } from "expo-router";
import { AppText, Page, PrimaryButton, ScreenHeading } from "@/components/ui";
import { colors } from "@/theme";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Page>
      <ScreenHeading
        eyebrow="CYKEL"
        title="Page not found"
        description="That screen isn’t part of the Cykel app."
      />
      <PrimaryButton title="Go back" icon="arrow-left" onPress={() => router.replace("/")} />
      <AppText style={{ marginTop: 16, color: colors.muted, fontSize: 10 }}>
        Return to your dashboard to continue.
      </AppText>
    </Page>
  );
}
