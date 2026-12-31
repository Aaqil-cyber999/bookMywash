"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { HeroSearch } from "@/components/marketplace/hero-search";
import { usePrefs } from "@/components/providers/app-prefs";
import { cn } from "@/lib/utils";

const HERO_SLIDES = [
  { src: "/images/shops/shinelab-colombo.jpg", label: "ShineLab · Colombo 03" },
  { src: "/images/services/premium-wash.jpg", label: "Snow Foam Studio" },
  { src: "/images/services/full-detailing.jpg", label: "Ceramic & Detailing" },
];

const TYPE_PHRASES = [
  "Discover verified car washes near you...",
  "Book a snow foam wash in seconds...",
  "Compare real photos & LKR pricing...",
  "Skip the queue with instant QR check-in...",
];

const QUICK_CITIES = ["Colombo", "Nugegoda", "Dehiwala", "Kandy", "Galle", "Negombo"];

export function HeroSection({
  cities,
  categories,
}: {
  cities: string[];
  categories: { slug: string; name: string }[];
}) {
  const { t } = usePrefs();
  const [idx, setIdx] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setIdx((p) => (p + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const full = TYPE_PHRASES[phraseIdx];
    const delay = deleting ? 28 : typed.length === full.length ? 1600 : 48;
    const timer = setTimeout(() => {
      if (!deleting && typed.length < full.length) {
        setTyped(full.slice(0, typed.length + 1));
      } else if (!deleting && typed.length === full.length) {
        setDeleting(true);
      } else if (deleting && typed.length > 0) {
        setTyped(full.slice(0, typed.length - 1));
      } else {
        setDeleting(false);
        setPhraseIdx((p) => (p + 1) % TYPE_PHRASES.length);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [typed, deleting, phraseIdx]);

  return (
    <section className="relative flex min-h-[72vh] items-center justify-center overflow-hidden bg-ink-950 px-5 pt-22 pb-10 text-white sm:min-h-[78vh] sm:px-10 sm:pb-12">
      <AnimatePresence mode="sync">
        <motion.img
          key={HERO_SLIDES[idx].src}
          src={HERO_SLIDES[idx].src}
          alt={HERO_SLIDES[idx].label}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover object-[50%_25%]"
        />
      </AnimatePresence>

      {/* Clean, natural vignette — lets the real studio photography pop */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/92 via-ink-950/32 to-ink-950/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/60 via-transparent to-transparent" />

      {/* Subtle slide indicator */}
      <div className="absolute right-4 top-20 z-10 hidden items-center gap-2 rounded-full border border-white/20 bg-ink-950/35 px-3 py-1.5 backdrop-blur-md sm:right-8 sm:top-24 sm:flex">
        <span className="text-[11px] font-medium text-white/85">{HERO_SLIDES[idx].label}</span>
        <div className="flex gap-1">
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.src}
              onClick={() => setIdx(i)}
              aria-label={`Show ${s.label}`}
              className={cn(
                "h-1.5 cursor-pointer rounded-full transition-all",
                i === idx ? "w-5 bg-aqua-400" : "w-1.5 bg-white/40 hover:bg-white/70"
              )}
            />
          ))}
        </div>
      </div>

      <div className="container-page relative z-10 w-full px-4 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl"
        >
          <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
            {t.heroTitle1}{" "}
            <span className="text-aqua-300">{t.heroTitle2}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-white/80 sm:mt-4 sm:text-sm">
            {t.heroSubtitle}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroSearch cities={cities} categories={categories} className="mx-auto mt-6 w-full max-w-[270px] text-left sm:mt-7 md:max-w-3xl" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.5 }}
          className="mx-auto mt-4 max-w-2xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] sm:mt-5"
        >
          <div className="animate-marquee gap-2">
            {[...QUICK_CITIES, ...QUICK_CITIES].map((city, i) => (
              <Link
                key={`${city}-${i}`}
                href={`/explore?city=${encodeURIComponent(city)}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-ink-950/30 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition hover:border-aqua-300/60 hover:bg-white/15"
              >
                {city}
                <ArrowUpRight className="h-3 w-3 opacity-70" />
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Big non-clickable search-bar-style glass typewriter pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, duration: 0.5 }}
          className="pointer-events-none mx-auto mt-6 flex h-12 w-full max-w-xl items-center gap-3 rounded-full border border-white/25 bg-white/12 px-5 text-left shadow-[0_20px_50px_-15px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-2xl sm:mt-7 sm:h-14 sm:px-6"
          aria-hidden="true"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-aqua-300 sm:h-5 sm:w-5" />
          <span className="truncate text-xs font-medium text-white/90 sm:text-sm">
            {typed}
            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-aqua-300 align-middle" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
