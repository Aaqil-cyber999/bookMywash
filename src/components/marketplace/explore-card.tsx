"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Navigation, Scale, Star } from "lucide-react";
import { FavouriteButton } from "./shop-card";
import { cn, formatLkr } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function ExploreCard({
  shop,
  favourite,
  distanceKm,
  active = false,
  compared = false,
  index = 0,
  onHover,
  onToggleCompare,
}: {
  shop: ShopCardData;
  favourite: boolean;
  distanceKm: number;
  active?: boolean;
  compared?: boolean;
  index?: number;
  onHover: () => void;
  onToggleCompare?: () => void;
}) {
  const topServices = shop.services.slice(0, 2).map((s) => s.categoryName).join(" · ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={onHover}
    >
      <Link
        href={`/shops/${shop.slug}`}
        className={cn(
          "group block rounded-2xl transition-all duration-300",
          active && "ring-2 ring-aqua-400/60 ring-offset-4"
        )}
      >
        {/* Clean editorial image — Airbnb/Fresha ratio */}
        <div className="img-frame relative aspect-[16/11] rounded-2xl bg-ink-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shop.coverImageUrl}
            alt={shop.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />

          {/* Minimal overlay pills */}
          <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5">
            {shop.isFeatured && (
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink-900 shadow-sm backdrop-blur">
                Top pick
              </span>
            )}
            <span
              className={cn(
                "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md",
                shop.isOpen ? "bg-emerald-500/90 text-white" : "bg-ink-950/65 text-white"
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", shop.isOpen ? "bg-white" : "bg-ink-300")} />
              {shop.isOpen ? "Open" : "Closed"}
            </span>
          </div>

          <FavouriteButton shopId={shop.id} initial={favourite} className="absolute right-3 top-3 z-10" />

          <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-ink-950/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            <Navigation className="h-3 w-3 text-aqua-300" /> {distanceKm} km
          </span>

          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleCompare();
              }}
              className={cn(
                "absolute bottom-3 right-3 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition",
                compared
                  ? "bg-aqua-400 text-ink-950 shadow-sm"
                  : "bg-ink-950/60 text-white hover:bg-white hover:text-ink-900"
              )}
            >
              <Scale className="h-3 w-3" /> {compared ? "Added" : "Compare"}
            </button>
          )}
        </div>

        {/* Calm, unboxed typography below image (zero e-commerce button clutter) */}
        <div className="mt-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1 truncate text-[15px] font-semibold text-ink-900 group-hover:text-aqua-700 transition-colors">
              <span className="truncate">{shop.name}</span>
              {shop.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-electric-500" />}
            </h3>
            <p className="mt-0.5 truncate text-[13px] text-ink-500">{shop.city} · {shop.address}</p>
            {topServices && <p className="mt-0.5 truncate text-[12px] text-ink-400">{topServices}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1 pt-0.5 text-[13px] font-semibold text-ink-900">
            <Star className="h-3.5 w-3.5 fill-ink-900 text-ink-900" />
            {shop.ratingAvg ? shop.ratingAvg.toFixed(1) : "New"}
            <span className="font-normal text-ink-400">({shop.reviewCount})</span>
          </div>
        </div>

        <p className="mt-1.5 text-[13px] text-ink-600">
          From <span className="font-semibold text-ink-900">{formatLkr(shop.startingPrice)}</span>{" "}
          <span className="text-ink-400">· {shop.services.length} services</span>
        </p>
      </Link>
    </motion.div>
  );
}
