"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { List, Map as MapIcon, Scale, Search, X } from "lucide-react";
import { ExploreCard } from "./explore-card";
import { ExploreFilterBar } from "./explore-filter-bar";
import { ExploreFiltersModal } from "./explore-filters";
import { ExploreMapPanel } from "./explore-map";
import { CompareModal } from "./compare-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/card";
import { usePrefs } from "@/components/providers/app-prefs";
import { calculateDistanceKm, cn } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function ExploreClient({
  shops,
  categories,
  cities,
  favIds,
  initial,
}: {
  shops: ShopCardData[];
  categories: { slug: string; name: string }[];
  cities: string[];
  favIds: string[];
  initial: { q?: string; category?: string; city?: string; sort?: string; view?: string; lat?: string; lng?: string };
}) {
  const favSet = useMemo(() => new Set(favIds), [favIds]);
  const { t } = usePrefs();
  const [q, setQ] = useState(initial.q ?? "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [sort, setSort] = useState(initial.sort ?? "popularity");
  const [maxPrice, setMaxPrice] = useState(70000);
  const [minRating, setMinRating] = useState(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [facilities, setFacilities] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [showMap, setShowMap] = useState(initial.view !== "list");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(() => {
    const la = Number(initial.lat);
    const ln = Number(initial.lng);
    return Number.isFinite(la) && Number.isFinite(ln) && la !== 0 && ln !== 0 ? { lat: la, lng: ln } : null;
  });
  const [activeId, setActiveId] = useState<string | null>(shops[0]?.id ?? null);

  function locateMe() {
    navigator.geolocation?.getCurrentPosition(
      (pos) => { setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setSort("distance"); },
      () => { setUserCoords({ lat: 6.9271, lng: 79.8612 }); setSort("distance"); }
    );
  }

  function resetFilters() {
    setQ(""); setCategory(""); setCity(""); setMaxPrice(70000); setMinRating(0);
    setOpenOnly(false); setFacilities([]); setSort("popularity");
  }

  const activeFilterCount =
    (city ? 1 : 0) + (maxPrice < 70000 ? 1 : 0) + (minRating > 0 ? 1 : 0) + (openOnly ? 1 : 0) + facilities.length;

  const filtered = useMemo(() => {
    const refLat = userCoords?.lat ?? 6.9271;
    const refLng = userCoords?.lng ?? 79.8612;
    const query = q.trim().toLowerCase();
    return shops
      .map((s) => ({ ...s, distanceKm: calculateDistanceKm(refLat, refLng, s.latitude, s.longitude) }))
      .filter((s) => {
        if (query && !`${s.name} ${s.city} ${s.address} ${s.services.map((x) => x.name).join(" ")}`.toLowerCase().includes(query)) return false;
        if (category && !s.categorySlugs.includes(category)) return false;
        if (city && s.city.toLowerCase() !== city.toLowerCase()) return false;
        if (s.startingPrice > maxPrice || (minRating > 0 && s.ratingAvg < minRating) || (openOnly && !s.isOpen)) return false;
        if (facilities.length && !facilities.every((f) => s.facilities.includes(f))) return false;
        return true;
      })
      .sort((a, b) =>
        sort === "rating" ? b.ratingAvg - a.ratingAvg
          : sort === "price_asc" ? a.startingPrice - b.startingPrice
          : sort === "price_desc" ? b.startingPrice - a.startingPrice
          : sort === "distance" ? a.distanceKm - b.distanceKm
          : b.popularity - a.popularity
      );
  }, [shops, userCoords, q, category, city, maxPrice, minRating, openOnly, facilities, sort]);

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id]
    );
  }

  const comparedShops = filtered.filter((s) => compareIds.includes(s.id));

  return (
    <div className="min-h-screen bg-white">
      {/* Compact inline search header */}
      <div className="border-b border-ink-100 bg-white">
        <div className="container-page flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">
              {city ? `${city}` : t.discoverTitle}
            </h1>
            <p className="text-sm text-ink-500">
              {filtered.length} {t.verifiedReady}
            </p>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.searchExplorePh}
              className="h-11 w-full rounded-full border border-ink-200 bg-ink-50/70 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-400 shadow-sm transition focus:border-aqua-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-aqua-400/15"
            />
          </div>
        </div>
      </div>

      {/* Airbnb-style sticky horizontal category pills */}
      <ExploreFilterBar
        categories={categories}
        category={category}
        openOnly={openOnly}
        minRating={minRating}
        maxPrice={maxPrice}
        sort={sort}
        activeFilterCount={activeFilterCount}
        onCategory={setCategory}
        onToggleOpen={() => setOpenOnly((v) => !v)}
        onToggleTopRated={() => setMinRating((v) => (v >= 4.5 ? 0 : 4.5))}
        onToggleBudget={() => setMaxPrice((v) => (v <= 3000 ? 70000 : 3000))}
        onSort={setSort}
        onLocate={locateMe}
        onOpenModal={() => setFiltersOpen(true)}
      />

      {/* Split-screen discovery layout (Listings Left + Sticky Map Right) */}
      <div className="container-page py-6 pb-28">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-ink-100 bg-ink-50/40">
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title={t.noMatch}
              action={<Button onClick={resetFilters}>{t.clearFilters}</Button>}
            />
          </div>
        ) : (
          <div className={cn("grid gap-8", showMap && "lg:grid-cols-[1.15fr_0.85fr]")}>
            <div className={cn("grid gap-x-6 gap-y-9 sm:grid-cols-2", !showMap && "lg:grid-cols-3")}>
              {filtered.map((s, i) => (
                <ExploreCard
                  key={s.id}
                  shop={s}
                  favourite={favSet.has(s.id)}
                  distanceKm={s.distanceKm}
                  active={showMap && activeId === s.id}
                  compared={compareIds.includes(s.id)}
                  index={i}
                  onHover={() => setActiveId(s.id)}
                  onToggleCompare={() => toggleCompare(s.id)}
                />
              ))}
            </div>

            <AnimatePresence>
              {showMap && (
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="hidden lg:sticky lg:top-[152px] lg:block lg:h-[calc(100vh-176px)]"
                >
                  <ExploreMapPanel shops={filtered} activeId={activeId} onSelect={setActiveId} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Floating Airbnb-style Show Map + Compare pill */}
      {filtered.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2">
          {compareIds.length > 0 && (
            <div className="inline-flex items-center gap-1 rounded-full bg-aqua-400 p-1 pl-3.5 text-ink-950 shadow-lift">
              <button
                onClick={() => setCompareOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 py-1.5 text-xs font-bold sm:text-sm"
              >
                <Scale className="h-4 w-4" /> Compare ({compareIds.length})
              </button>
              <button
                onClick={() => setCompareIds([])}
                aria-label="Clear compare"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-ink-950/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <button
            onClick={() => setShowMap((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-xs font-semibold text-white shadow-lift transition hover:scale-105 hover:bg-ink-800 sm:text-sm"
          >
            {showMap ? (
              <>
                <List className="h-4 w-4 text-aqua-400" /> {t.fullGrid}
              </>
            ) : (
              <>
                <MapIcon className="h-4 w-4 text-aqua-400" /> {t.showMap}
              </>
            )}
          </button>
        </div>
      )}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        shops={comparedShops}
        onRemove={(id) => {
          const next = compareIds.filter((x) => x !== id);
          setCompareIds(next);
          if (!next.length) setCompareOpen(false);
        }}
      />

      <ExploreFiltersModal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        cities={cities}
        city={city}
        maxPrice={maxPrice}
        minRating={minRating}
        openOnly={openOnly}
        facilities={facilities}
        resultCount={filtered.length}
        onCity={setCity}
        onMaxPrice={setMaxPrice}
        onMinRating={setMinRating}
        onOpenOnly={setOpenOnly}
        onToggleFacility={(f) => setFacilities((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))}
        onReset={resetFilters}
      />
    </div>
  );
}
