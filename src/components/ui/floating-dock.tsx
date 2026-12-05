"use client";

import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { ReactNode } from "react";

type FloatingDockItem = {
  title: string;
  icon: ReactNode;
  href: string;
  current?: boolean;
};

export function FloatingDock({ items }: { items: FloatingDockItem[] }) {
  return (
    <>
      <FloatingDockDesktop items={items} />
      <FloatingDockMobile items={items} />
    </>
  );
}

function FloatingDockMobile({ items }: { items: FloatingDockItem[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="floating-dock-mobile-items">
      {items.map((item) => (
        <Link
          className={`floating-dock-mobile-item${item.current ? " current" : ""}`}
          href={item.href}
          aria-current={item.current ? "page" : undefined}
          key={item.href}
        >
          {item.current && (
            <motion.span
              className="floating-dock-mobile-indicator"
              layoutId="floating-dock-active-tab"
              aria-hidden="true"
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 340, damping: 30 }
              }
            />
          )}
          <span className="floating-dock-mobile-icon">{item.icon}</span>
          <span className="floating-dock-mobile-label">{item.title}</span>
        </Link>
      ))}
    </div>
  );
}

function FloatingDockDesktop({ items }: { items: FloatingDockItem[] }) {
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);

  return (
    <motion.div
      className="floating-dock-desktop"
      onMouseMove={(event) => mouseX.set(event.clientX)}
      onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
    >
      {items.map((item) => (
        <FloatingDockItemDesktop key={item.title} mouseX={mouseX} item={item} />
      ))}
    </motion.div>
  );
}

function FloatingDockItemDesktop({
  mouseX,
  item,
}: {
  mouseX: MotionValue<number>;
  item: FloatingDockItem;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const distance = useTransform(mouseX, (value) => {
    const bounds = ref.current?.getBoundingClientRect();
    return bounds ? value - bounds.x - bounds.width / 2 : 0;
  });
  const widthTransform = useTransform(
    distance,
    [-150, 0, 150],
    prefersReducedMotion ? [44, 44, 44] : [40, 66, 40],
  );
  const iconTransform = useTransform(
    distance,
    [-150, 0, 150],
    prefersReducedMotion ? [21, 21, 21] : [20, 32, 20],
  );
  const width = useSpring(widthTransform, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });
  const iconSize = useSpring(iconTransform, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      className="floating-dock-desktop-link"
      href={item.href}
      aria-label={item.title}
      aria-current={item.current ? "page" : undefined}
    >
      <motion.div
        ref={ref}
        className={`floating-dock-desktop-item${item.current ? " current" : ""}`}
        style={{ width, height: width }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence>
          {hovered && !prefersReducedMotion && (
            <motion.span
              className="floating-dock-tooltip"
              initial={{ opacity: 0, y: 5, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 2, x: "-50%" }}
            >
              {item.title}
            </motion.span>
          )}
        </AnimatePresence>
        <motion.span
          className="floating-dock-desktop-icon"
          style={{ width: iconSize, height: iconSize }}
        >
          {item.icon}
        </motion.span>
      </motion.div>
    </Link>
  );
}
