"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MessageCircle, QrCode, ShieldCheck, Sparkles, Tag } from "lucide-react";
import { FadeIn } from "@/components/ui/motion";
import { usePrefs } from "@/components/providers/app-prefs";

const EASE = [0.22, 1, 0.36, 1] as const;

export function EditorialMetricsBand() {
  const { t } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const [liveVisits, setLiveVisits] = useState(128);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.03, 1.1]);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveVisits((n) => n + (Math.random() > 0.35 ? 1 : 2));
    }, 3200);
    return () => clearInterval(id);
  }, []);

  return (
    <section ref={ref} className="relative mb-16 w-full overflow-hidden bg-ink-950 text-white sm:mb-24">
      {/* Subtle ambient glow accents */}
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-aqua-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/3 h-64 w-64 rounded-full bg-electric-500/12 blur-3xl" />

      <div className="grid items-stretch lg:grid-cols-[1fr_1.05fr] lg:min-h-[460px]">
        {/* Left editorial content */}
        <div className="relative z-10 flex flex-col justify-center px-6 pt-12 pb-6 sm:px-12 lg:py-16 lg:pl-[max(3rem,calc((100vw-80rem)/2+2rem))] lg:pr-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-semibold text-aqua-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Instant bay booking
            </div>
            <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
              {t.skipQueue}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-300 sm:text-base">
              {t.skipQueueSub}
            </p>
          </motion.div>

          {/* Animated floating stat strip */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
            className="mt-9 grid max-w-md grid-cols-3 gap-3"
          >
            {[
              { value: "10+", label: t.verifiedStudios, accent: true },
              { value: "2.4k", label: t.washesBooked, accent: false },
              { value: "4.8★", label: t.avgRatingLabel, accent: false },
            ].map((s, idx) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.18 + idx * 0.08, duration: 0.5, ease: EASE }}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 backdrop-blur-md transition hover:border-aqua-400/40 hover:bg-white/[0.1]"
              >
                <p className={`font-display text-2xl font-bold sm:text-3xl ${s.accent ? "text-aqua-300" : "text-white"}`}>
                  {s.value}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-300">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Right full-bleed parallax photo */}
        <div className="relative min-h-[280px] overflow-hidden lg:min-h-full">
          <motion.img
            style={{ y: imgY, scale: imgScale }}
            src="/images/services/ceramic-coating.jpg"
            alt="Ceramic coating studio"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink-950/30" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-950/35 via-22% to-transparent lg:bg-gradient-to-r lg:from-ink-950 lg:via-ink-950/35 lg:via-22% lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-transparent via-30% to-transparent" />

          {/* Minimal editorial Live Visits stat floating cleanly over the photo */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.55, ease: EASE }}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-[0.24em] text-white">
                Live visits
              </span>
            </div>
            <p className="font-display text-6xl font-extrabold leading-none tracking-[-0.04em] tabular-nums text-white sm:text-8xl lg:text-[7rem]">
              {liveVisits}<span className="text-white/85">+</span>
            </p>
            <p className="mt-3 text-xs font-semibold tracking-wide text-white/90">
              Drivers browsing now
            </p>
          </motion.div>

          {/* Floating glass badge over photo */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25, duration: 0.55, ease: EASE }}
            className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center gap-2 sm:bottom-6 sm:left-6 sm:right-auto"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl">
              <QrCode className="h-3.5 w-3.5 text-aqua-300" /> QR check-in
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-ink-950/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Verified bays
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function DualSpotlightBand() {
  const { t } = usePrefs();
  return (
    <section className="container-page pb-16 sm:pb-24">
      <div className="grid gap-4 md:grid-cols-2">
        <FadeIn>
          <Link
            href="/explore?category=full-vehicle-detailing"
            className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl bg-ink-950 p-7 text-white sm:min-h-[280px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/services/full-detailing.jpg"
              alt="Full detailing packages"
              className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-aqua-400 px-3 py-1 text-[11px] font-bold text-ink-950">
                <Tag className="h-3 w-3" /> DETAILING
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold">{t.offerTitle}</h3>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-white/80">
                {t.bookNow} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        </FadeIn>

        <FadeIn delay={0.08}>
          <Link
            href="/partner/register"
            className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl bg-ink-950 p-7 text-white sm:min-h-[280px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/shops/shinelab-colombo.jpg"
              alt="Partner studio"
              className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-bold text-white">
                <MessageCircle className="h-3 w-3" /> 077 956 026
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold">{t.listShop}</h3>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-white/80">
                {t.connectWa} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}
