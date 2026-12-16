"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function StickySidebar({ label, children, mobileLabel }: { label: string; children: ReactNode; mobileLabel?: string }) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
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
    <aside ref={sidebar} className={mobileLabel ? "ev-sticky-sidebar ev-mobile-filter" : "ev-sticky-sidebar"} aria-label={label}>
      {mobileLabel ? <>
        <button className="ev-mobile-filter-toggle" type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(!expanded)}>
          <SlidersHorizontal size={17} aria-hidden="true"/><span>{mobileLabel}</span><ChevronDown size={17} aria-hidden="true"/>
        </button>
        <div id={panelId} className="ev-mobile-filter-content" data-expanded={expanded}>{children}</div>
      </> : children}
    </aside>
  );
}
