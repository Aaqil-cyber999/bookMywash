"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Navigation, Scale, Star } from "lucide-react";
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={onHover}
      className="w-full min-w-0"
    >
      <Link
        href={`/shops/${shop.slug}`}
        className={cn(
          "group flex w-full min-w-0 items-center gap-3 rounded-2xl border bg-white p-2.5 transition-all duration-200 hover:shadow-card focus:outline-none sm:gap-4 sm:p-3 dark:bg-[#0e1629]",
          active ? "border-ink-200 shadow-card dark:border-white/20" : "border-ink-100 dark:border-white/10"
        )}
      >
        {/* Left crisp thumbnail */}
        <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-ink-100 sm:h-28 sm:w-36">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shop.coverImageUrl}
            alt={shop.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <FavouriteButton
            shopId={shop.id}
            initial={favourite}
            className="absolute right-1.5 top-1.5 h-7 w-7"
          />
          <span
            className={cn(
              "absolute bottom-1.5 left-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur",
              shop.isOpen ? "bg-emerald-500/90 text-white" : "bg-ink-950/70 text-white"
            )}
          >
            {shop.isOpen ? "Open" : "Closed"}
          </span>
        </div>

        {/* Right clean details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-sm font-bold text-ink-900 transition-colors group-hover:text-aqua-600 sm:text-[15px]">
                {shop.name}
              </h3>
              <span className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-ink-900">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {shop.ratingAvg ? shop.ratingAvg.toFixed(1) : "New"}
              </span>
            </div>

            <p className="mt-0.5 truncate text-xs text-ink-500">{shop.city} · {shop.address}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-400">
              <Navigation className="h-3 w-3 text-aqua-600" /> {distanceKm} km · {shop.services.length} services
            </p>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs text-ink-500">
              From <strong className="text-sm text-ink-900">{formatLkr(shop.startingPrice)}</strong>
            </span>

            <div className="flex items-center gap-1.5">
              {onToggleCompare && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onToggleCompare();
                  }}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition",
                    compared
                      ? "border-aqua-400 bg-aqua-400 text-ink-950"
                      : "border-ink-200 bg-ink-50 text-ink-600 hover:bg-ink-100 dark:border-white/15 dark:bg-white/10 dark:text-ink-200"
                  )}
                >
                  <Scale className="h-2.5 w-2.5" /> {compared ? "Added" : "Compare"}
                </button>
              )}
              <ChevronRight className="h-4 w-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-aqua-600" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
