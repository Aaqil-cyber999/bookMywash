"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BadgeCheck, Heart, MapPin, Navigation, Star } from "lucide-react";
import { cn, formatLkr } from "@/lib/utils";
import { useToast } from "@/components/ui/overlay";
import type { ShopCardData } from "@/lib/queries";

export function FavouriteButton({
  shopId,
  initial,
  className,
}: {
  shopId: string;
  initial: boolean;
  className?: string;
}) {
  const [fav, setFav] = useState(initial);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    const res = await fetch("/api/favourites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopId }),
    });
    setBusy(false);
    if (res.status === 401) {
      toast({ title: "Sign in to save shops", description: "Create a free account to build your favourites list.", tone: "info" });
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!res.ok) {
      toast({ title: "Could not update favourites", tone: "error" });
      return;
    }
    const data = await res.json();
    setFav(data.favourited);
    toast({ title: data.favourited ? "Saved to favourites" : "Removed from favourites" });
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      aria-label={fav ? "Remove from favourites" : "Save to favourites"}
      className={cn(
        "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110",
        className
      )}
    >
      <Heart className={cn("h-4.5 w-4.5 transition", fav ? "fill-red-500 text-red-500" : "text-ink-700")} />
    </button>
  );
}

export function ShopCard({
  shop,
  favourite = false,
  distanceKm,
  layout = "grid",
  index = 0,
}: {
  shop: ShopCardData;
  favourite?: boolean;
  distanceKm?: number | null;
  layout?: "grid" | "list";
  index?: number;
}) {
  const visibleServices = shop.services.slice(0, 3);
  const more = shop.services.length - visibleServices.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05 }}
    >
      <Link
        href={`/shops/${shop.slug}`}
        className={cn(
          "group block overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift",
          layout === "list" && "sm:flex"
        )}
      >
        <div className={cn("img-frame relative", layout === "list" ? "aspect-[4/3] sm:aspect-auto sm:w-80 sm:shrink-0" : "aspect-[4/3]")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shop.coverImageUrl}
            alt={shop.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
          <div className="absolute left-3 top-3 z-10 flex gap-1.5">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md",
                shop.isOpen ? "bg-emerald-500/90 text-white" : "bg-ink-900/75 text-white"
              )}
            >
              {shop.isOpen ? "Open now" : "Closed"}
            </span>
            {shop.isFeatured && (
              <span className="rounded-full bg-aqua-400 px-2.5 py-1 text-[11px] font-bold text-ink-950">Featured</span>
            )}
          </div>
          <FavouriteButton shopId={shop.id} initial={favourite} className="absolute right-3 top-3 z-10" />
          {distanceKm != null && (
            <span className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-800 backdrop-blur">
              <Navigation className="h-3 w-3" /> {distanceKm} km away
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-1.5 truncate text-base font-semibold text-ink-900">
                <span className="truncate">{shop.name}</span>
                {shop.isVerified && <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-electric-500" />}
              </h3>
              <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-ink-400">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> {shop.city}
                {layout === "list" && <span className="truncate"> · {shop.address}</span>}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-ink-50 px-2 py-1 text-sm font-semibold">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {shop.ratingAvg ? shop.ratingAvg.toFixed(1) : "New"}
              <span className="font-normal text-ink-400">({shop.reviewCount})</span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {visibleServices.map((s) => (
              <span key={s.name} className="rounded-md bg-ink-50 px-2 py-0.5 text-xs text-ink-600">
                {s.categoryName}
              </span>
            ))}
            {more > 0 && <span className="rounded-md px-1 py-0.5 text-xs text-ink-400">+{more} more</span>}
          </div>
          <div className="mt-4 flex items-end justify-between border-t border-ink-100 pt-3.5">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-ink-400">From</p>
              <p className="text-base font-bold text-ink-900">{formatLkr(shop.startingPrice)}</p>
            </div>
            <span className="rounded-xl bg-ink-900 px-3.5 py-2 text-xs font-semibold text-white transition group-hover:bg-aqua-400 group-hover:text-ink-950">
              View shop
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
