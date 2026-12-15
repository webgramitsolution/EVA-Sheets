"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StickySidebar({ label, children }: { label: string; children: ReactNode }) {
  const sidebar = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = sidebar.current;
    if (!element) return;

    // Let a taller sidebar scroll with the page until its bottom is visible.
    const measure = () => {
      element.style.setProperty("--ev-sidebar-height", `${element.offsetHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <aside ref={sidebar} className="ev-sticky-sidebar" aria-label={label}>
      {children}
    </aside>
  );
}
