"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Navigation, Star } from "lucide-react";
import { cn, formatLkr } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function ExploreMapPanel({
  shops,
  activeId,
  onSelect,
}: {
  shops: (ShopCardData & { distanceKm: number })[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  const active = shops.find((s) => s.id === activeId) ?? shops[0] ?? null;

  if (!active) return null;

  return (
    <div className="relative h-full overflow-hidden rounded-3xl border border-ink-100 bg-ink-100 shadow-card">
      <iframe
        key={active.id}
        title={`Map of ${active.name}`}
        className="h-full w-full border-0"
        loading="lazy"
        src={`https://www.google.com/maps?q=${active.latitude},${active.longitude}&z=14&output=embed`}
      />

      {/* Quick studio switcher pills along top */}
      <div className="no-scrollbar absolute inset-x-3 top-3 flex gap-1.5 overflow-x-auto pb-1">
        {shops.slice(0, 10).map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={cn(
              "shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold shadow-md backdrop-blur transition",
              active.id === s.id
                ? "bg-ink-950 text-white scale-105"
                : "bg-white/95 text-ink-900 hover:bg-aqua-400"
            )}
          >
            {formatLkr(s.startingPrice).replace("LKR ", "Rs ")}
          </button>
        ))}
      </div>

      {/* Floating preview card at bottom of map */}
      <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-ink-100 bg-white/95 p-3 shadow-lift backdrop-blur-xl">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={active.coverImageUrl} alt={active.name} className="h-20 w-24 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="truncate text-sm font-bold text-ink-900">{active.name}</h4>
              <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {active.ratingAvg.toFixed(1)}
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-500">
              <MapPin className="h-3 w-3 shrink-0 text-aqua-600" /> {active.address}
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${active.latitude},${active.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-ink-900"
              >
                <Navigation className="h-3.5 w-3.5" /> Directions
              </a>
              <Link
                href={`/shops/${active.slug}`}
                className="inline-flex items-center gap-1 rounded-full bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-aqua-400 hover:text-ink-950"
              >
                Book now <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
