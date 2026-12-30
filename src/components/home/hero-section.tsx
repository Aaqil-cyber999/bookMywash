"use client";

import { motion } from "framer-motion";
import { Clock, ShieldCheck, Sparkles, Star } from "lucide-react";
import { HeroSearch } from "@/components/marketplace/hero-search";

export function HeroSection({
  cities,
  categories,
}: {
  cities: string[];
  categories: { slug: string; name: string }[];
}) {
  return (
    <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-ink-950 pt-[72px] text-white">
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

      <div className="container-page relative z-10 py-16 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-aqua-300 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" /> Sri Lanka&apos;s #1 vehicle washing &amp; detailing marketplace
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Find. Book. <span className="text-gradient">Shine.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-200 sm:text-lg">
            Discover and book the best car washes near you. Compare real shop photos, transparent LKR prices and live time slots across Sri Lanka.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroSearch cities={cities} categories={categories} className="mt-10 max-w-5xl" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ink-200"
        >
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-aqua-400" /> Verified wash centres</span>
          <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-aqua-400" /> Live slot availability</span>
          <span className="flex items-center gap-2"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> 4.8 avg customer rating</span>
        </motion.div>
      </div>
    </section>
  );
}
