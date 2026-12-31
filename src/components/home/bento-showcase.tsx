"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Star } from "lucide-react";
import { FadeIn } from "@/components/ui/motion";
import { GoogleRatingBadge } from "@/components/ui/google-rating";
import { usePrefs } from "@/components/providers/app-prefs";
import { formatLkr } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function BentoShowcase({ shops }: { shops: ShopCardData[] }) {
  const { t } = usePrefs();
  if (!shops.length) return null;

  return (
    <section className="container-page pt-12 pb-6 sm:pt-16 sm:pb-8">
      <FadeIn className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
            {t.curatedStudios}
          </h2>
          <p className="mt-1 text-sm text-ink-500">{t.curatedSub}</p>
        </div>
        <Link href="/explore" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink-900 hover:text-aqua-600 transition">
          {t.exploreAll} <ArrowRight className="h-4 w-4" />
        </Link>
      </FadeIn>

      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {shops.slice(0, 3).map((s, idx) => (
          <FadeIn key={s.id} delay={0.06 * idx}>
            <motion.div
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
            >
              <Link
                href={`/shops/${s.slug}`}
                className="img-frame group relative block aspect-[16/10] rounded-2xl bg-ink-950 transition-shadow duration-300 ease-out hover:shadow-[0_24px_48px_-16px_rgba(10,16,32,0.5)] hover:ring-2 hover:ring-aqua-400/50 active:ring-aqua-400"
              >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.coverImageUrl}
                alt={s.name}
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-108"
              />
              <GoogleRatingBadge
                rating={s.ratingAvg}
                dark
                className="absolute left-3 top-3 z-10 transition group-hover:bg-ink-950/85"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3.5 text-white transition-transform duration-300 group-hover:-translate-y-0.5 sm:p-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-medium uppercase tracking-widest text-aqua-300">{s.city}</p>
                  <h3 className="mt-0.5 flex items-center gap-1.5 font-display text-base font-bold leading-snug">
                    <span className="truncate">{s.name}</span>
                    {s.isVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-aqua-400" />}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-white/75">From {formatLkr(s.startingPrice)}</p>
                </div>
                <span className="inline-flex shrink-0 translate-y-2 items-center gap-1 rounded-full bg-aqua-400 px-2.5 py-1 text-[10px] font-bold text-ink-950 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  Book <ArrowRight className="h-3 w-3" />
                </span>
              </div>
              </Link>
            </motion.div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
