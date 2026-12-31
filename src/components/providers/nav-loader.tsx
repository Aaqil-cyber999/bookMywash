"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { WashLoader } from "@/components/ui/wash-loader";

/**
 * Instant global navigation feedback: shows a glowing top bar + compact
 * soap-bubble pill the moment a user taps any internal link, and hides
 * as soon as the new route finishes rendering.
 */
export function NavLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Route settled -> hide loader
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  // Safety timeout so loader never gets stuck on aborted/cancelled nav
  useEffect(() => {
    if (!navigating) return;
    const t = setTimeout(() => setNavigating(false), 8000);
    return () => clearTimeout(t);
  }, [navigating]);

  // Intercept internal link clicks
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const current = window.location.pathname + window.location.search;
        const next = url.pathname + url.search;
        if (next === current) return;
        setNavigating(true);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <AnimatePresence>
      {navigating && (
        <>
          <motion.div
            key="nav-bar"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 0.85, opacity: 1 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left" }}
            className="pointer-events-none fixed inset-x-0 top-0 z-[99999] h-1 bg-gradient-to-r from-aqua-400 via-electric-500 to-aqua-300 shadow-[0_0_12px_rgba(18,194,238,0.75)]"
          />
          <motion.div
            key="nav-pill"
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.94 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed left-1/2 top-4 z-[99999] -translate-x-1/2"
          >
            <WashLoader compact label="Loading…" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
