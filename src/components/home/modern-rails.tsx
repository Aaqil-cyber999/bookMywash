"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { FadeIn } from "@/components/ui/motion";
import { usePrefs } from "@/components/providers/app-prefs";
import { formatLkr } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function ServicesStrip({
  categories,
}: {
  categories: { id: string; slug: string; name: string; imageUrl: string; _count: { services: number } }[];
}) {
  const { t } = usePrefs();
  return (
    <section className="border-b border-ink-100 pt-4 pb-8 sm:pt-6 sm:pb-10">
      <div className="container-page">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-ink-400">{t.browseServices}</h2>
          <Link href="/services" className="text-xs font-semibold text-ink-600 hover:text-aqua-600 transition">
            {t.allWord} {categories.length} →
          </Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-2 pb-2 [mask-image:linear-gradient(to_right,transparent,black_3%,black_93%,transparent)] sm:gap-4 sm:px-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/explore?category=${c.slug}`}
              className="group flex w-[132px] shrink-0 flex-col gap-2 sm:w-[152px]"
            >
              <div className="img-frame aspect-[4/3] rounded-2xl bg-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <span className="truncate text-xs font-semibold text-ink-800 group-hover:text-aqua-600 transition">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StudioRail({
  title,
  shops,
  href,
}: {
  title: string;
  shops: ShopCardData[];
  href: string;
}) {
  const { t } = usePrefs();
  return (
    <section className="container-page pb-14 sm:pb-20">
      <FadeIn className="mb-5 flex items-end justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">{t.topRated}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-600 hover:text-aqua-600 transition">
          {t.seeAll} <ArrowRight className="h-4 w-4" />
        </Link>
      </FadeIn>
      <div className="no-scrollbar flex gap-5 overflow-x-auto px-2 pb-3 [mask-image:linear-gradient(to_right,transparent,black_3%,black_93%,transparent)] sm:px-3">
        {shops.map((s) => (
          <Link
            key={s.id}
            href={`/shops/${s.slug}`}
            className="group w-[260px] shrink-0 sm:w-[300px]"
          >
            <div className="img-frame relative aspect-[16/11] rounded-2xl bg-ink-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.coverImageUrl}
                alt={s.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-ink-900">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {s.ratingAvg.toFixed(1)}
              </span>
            </div>
            <h3 className="mt-3 truncate text-[15px] font-semibold text-ink-900 group-hover:text-aqua-600 transition">
              {s.name}
            </h3>
            <p className="mt-0.5 text-[13px] text-ink-500">
              {s.city} · From <strong className="text-ink-900">{formatLkr(s.startingPrice)}</strong>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
