"use client";

import { motion } from "framer-motion";
import { Clock, ShieldCheck, Sparkles, Star } from "lucide-react";
import { HeroSearch } from "@/components/marketplace/hero-search";
import { usePrefs } from "@/components/providers/app-prefs";

export function HeroSection({
  cities,
  categories,
}: {
  cities: string[];
  categories: { slug: string; name: string }[];
}) {
  const { t } = usePrefs();
  return (
    <section className="relative flex min-h-[82vh] items-center overflow-hidden bg-ink-950 pt-24 pb-12 text-white sm:min-h-[88vh] sm:pt-28">
      <motion.img
        initial={{ scale: 1.08, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 0.7 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        src="/images/brand/hero.jpg"
        alt="Freshly detailed luxury vehicle"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />

      <div className="container-page relative z-10 py-8 sm:py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-medium text-aqua-300 backdrop-blur-md sm:mb-6 sm:px-4 sm:py-1.5 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0" /> {t.heroBadge}
          </div>
          <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            {t.heroTitle1} <span className="text-gradient">{t.heroTitle2}</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-200 sm:mt-5 sm:text-lg">
            {t.heroSubtitle}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroSearch cities={cities} categories={categories} className="mt-6 max-w-5xl sm:mt-10" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-200 sm:mt-8 sm:gap-x-8 sm:text-sm"
        >
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-aqua-400" /> {t.verified}</span>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-aqua-400" /> {t.liveSlots}</span>
          <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {t.avgRating}</span>
        </motion.div>
      </div>
    </section>
  );
}
