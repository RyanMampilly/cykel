import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito-sans";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cykel — Ride your way",
  description:
    "Track your rides, celebrate your progress, and see the impact of every journey.",
  applicationName: "Cykel",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b2f1b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
