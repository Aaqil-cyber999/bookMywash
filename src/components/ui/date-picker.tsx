"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toYmd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatPretty(ymd: string) {
  if (!ymd) return "Pick date";
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function GlassDatePicker({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const todayStr = toYmd(new Date());
  const [view, setView] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  function updatePosition() {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const popW = 264;
    const left = Math.max(12, Math.min(window.innerWidth - popW - 12, r.left + r.width / 2 - popW / 2));
    const spaceBelow = window.innerHeight - r.bottom;
    const top = spaceBelow < 320 ? Math.max(12, r.top - 308) : r.bottom + 8;
    setPos({ top, left });
  }

  function toggle() {
    if (!open) updatePosition();
    setOpen((o) => !o);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onMove = () => updatePosition();
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open]);

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  function pick(ymd: string) {
    onChange(ymd);
    setOpen(false);
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = toYmd(tomorrow);

  return (
    <div className={cn("relative", className)}>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        className="flex h-9 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-2.5 text-left transition hover:bg-white/15 md:h-11 md:rounded-full md:bg-transparent md:px-3.5"
      >
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-aqua-300" />
        <span className={cn("truncate text-xs font-medium", value ? "text-white" : "text-white/70")}>
          {formatPretty(value)}
        </span>
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popRef}
                style={{ top: pos.top, left: pos.left }}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="fixed z-[9999] w-[264px] rounded-2xl border border-white/25 bg-ink-900/95 p-3 text-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
              >
                <div className="mb-2.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => pick(todayStr)}
                    className={cn(
                      "flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-semibold transition",
                      value === todayStr ? "bg-aqua-400 text-ink-950" : "bg-white/10 text-white/85 hover:bg-white/20"
                    )}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => pick(tomorrowStr)}
                    className={cn(
                      "flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-semibold transition",
                      value === tomorrowStr ? "bg-aqua-400 text-ink-950" : "bg-white/10 text-white/85 hover:bg-white/20"
                    )}
                  >
                    Tomorrow
                  </button>
                </div>

                <div className="mb-2 flex items-center justify-between px-1">
                  <button
                    type="button"
                    onClick={() => setView(new Date(year, month - 1, 1))}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-bold">{monthLabel}</span>
                  <button
                    type="button"
                    onClick={() => setView(new Date(year, month + 1, 1))}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-white/45">
                  {DAYS.map((d) => <span key={d}>{d}</span>)}
                </div>

                <div className="grid grid-cols-7 gap-0.5 text-center">
                  {Array.from({ length: firstDay }).map((_, i) => <span key={`e-${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const ymd = toYmd(new Date(year, month, day));
                    const past = ymd < todayStr;
                    const selected = value === ymd;
                    const isToday = ymd === todayStr;
                    return (
                      <button
                        key={ymd}
                        type="button"
                        disabled={past}
                        onClick={() => pick(ymd)}
                        className={cn(
                          "flex h-8 w-full cursor-pointer items-center justify-center rounded-lg text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-25",
                          selected
                            ? "bg-aqua-400 font-bold text-ink-950 shadow-sm"
                            : isToday
                              ? "border border-aqua-400/50 text-aqua-300 hover:bg-white/15"
                              : "text-white/85 hover:bg-white/15"
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
