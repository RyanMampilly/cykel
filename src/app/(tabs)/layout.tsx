"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppProvider } from "./app-context";
import { BrandMark, Icon } from "./components";
import type { NavigationItem } from "./shared-types";
import { FloatingDock } from "@/components/ui/floating-dock";
import Velaris from "@/components/ui/velaris";

const navigation: NavigationItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/track", label: "Track", icon: "bike" },
  { href: "/routes", label: "Routes", icon: "route" },
  { href: "/impact", label: "Impact", icon: "leaf" },
  { href: "/community", label: "Community", icon: "community" },
  { href: "/profile", label: "Profile", icon: "person" },
];

export default function TabsLayout({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();

  return (
    <AppProvider>
      <div className="app-frame">
        <div className="app-ambient" aria-hidden="true">
          <Velaris
            speed={0.6}
            grain={0.04}
            height="100%"
          />
        </div>
        <header className="app-header">
          <Link className="brand" href="/" aria-label="Cykel home">
            <BrandMark />
            <span>cykel</span>
          </Link>
          <Link className="header-profile" href="/profile" aria-label="Open profile and settings">
            <Icon name="person" size={19} />
          </Link>
        </header>

        <main className="screen-content">{children}</main>

        <nav className="bottom-nav" aria-label="Main navigation">
          <FloatingDock
            items={navigation.map((item) => ({
              title: item.label,
              icon: <Icon name={item.icon} size={19} />,
              href: item.href,
              current: item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
            }))}
          />
        </nav>
      </div>
    </AppProvider>
  );
}
