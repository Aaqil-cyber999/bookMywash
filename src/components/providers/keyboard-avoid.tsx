"use client";

import { useEffect } from "react";

/**
 * Prevents mobile virtual keyboards from covering focused inputs and modals.
 * - Publishes `--kb-offset` on <html> using VisualViewport (iOS Safari + Android Chrome).
 * - Scrolls the focused input/textarea/select into view once the keyboard finishes opening.
 */
export function KeyboardAvoid() {
  useEffect(() => {
    const vv = window.visualViewport;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const isEditable = (el: EventTarget | null): el is HTMLElement => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };

    const scrollActiveIntoView = () => {
      const active = document.activeElement;
      if (!isEditable(active)) return;
      if (window.innerWidth >= 1024) return;
      try {
        active.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        // Fallback for older browsers
      }
    };

    const updateOffset = () => {
      if (!vv) return;
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty("--kb-offset", `${Math.round(offset)}px`);
      if (offset > 120) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(scrollActiveIntoView, 120);
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      if (!isEditable(e.target)) return;
      if (window.innerWidth >= 1024) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(scrollActiveIntoView, 320);
    };

    const onFocusOut = () => {
      if (timer) clearTimeout(timer);
      // Reset quickly once keyboard dismisses
      timer = setTimeout(() => {
        if (!isEditable(document.activeElement)) {
          document.documentElement.style.setProperty("--kb-offset", "0px");
        }
      }, 100);
    };

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    vv?.addEventListener("resize", updateOffset);
    vv?.addEventListener("scroll", updateOffset);

    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", onFocusOut, true);
      vv?.removeEventListener("resize", updateOffset);
      vv?.removeEventListener("scroll", updateOffset);
      document.documentElement.style.setProperty("--kb-offset", "0px");
    };
  }, []);

  return null;
}
