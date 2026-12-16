"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Page scroller. On phones the app is a fixed-height shell (header and nav
 * stay put, only this area scrolls); on md+ it is a normal flowing column.
 */
export function AppScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div
      ref={ref}
      className="app-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain md:overflow-visible"
    >
      {children}
    </div>
  );
}
