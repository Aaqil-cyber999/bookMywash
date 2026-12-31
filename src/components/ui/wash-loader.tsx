"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Animated soap-bubble car wash loader matching the BookMyWash.lk brand.
 */
export function WashLoader({
  label = "Loading…",
  compact = false,
  className,
}: {
  label?: string;
  compact?: boolean;
  className?: string;
}) {
  const bubbles = [
    { size: 12, x: -18, delay: 0 },
    { size: 16, x: 0, delay: 0.25 },
    { size: 10, x: 18, delay: 0.5 },
  ];

  if (compact) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 rounded-full border border-aqua-400/40 bg-white/95 px-4 py-2 text-xs font-semibold text-ink-900 shadow-[0_12px_32px_-8px_rgba(10,16,32,0.28)] backdrop-blur-xl",
          className
        )}
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <motion.span
            animate={{ scale: [0.85, 1.2, 0.85], opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
            className="absolute inset-0 rounded-full bg-aqua-400/30"
          />
          <Sparkles className="relative h-3.5 w-3.5 text-aqua-600" />
        </span>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-12 text-center",
        className
      )}
    >
      <div className="relative flex h-16 w-20 items-end justify-center">
        {bubbles.map((b, i) => (
          <motion.span
            key={i}
            style={{
              width: b.size,
              height: b.size,
              left: `calc(50% + ${b.x}px - ${b.size / 2}px)`,
            }}
            animate={{
              y: [0, -34, -44],
              opacity: [0, 1, 0],
              scale: [0.7, 1.1, 0.8],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              delay: b.delay,
              ease: "easeOut",
            }}
            className="absolute bottom-3 rounded-full border border-aqua-400/70 bg-gradient-to-br from-white via-aqua-300/45 to-aqua-400/25 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_4px_12px_-2px_rgba(18,194,238,0.35)]"
          />
        ))}
        <motion.div
          animate={{ scale: [1, 1.06, 1], rotate: [-4, 4, -4] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-400 to-electric-500 text-white shadow-[0_12px_28px_-8px_rgba(18,194,238,0.65)]"
        >
          <Sparkles className="h-5 w-5" />
        </motion.div>
      </div>
      <p className="text-sm font-semibold text-ink-600">{label}</p>
    </div>
  );
}
