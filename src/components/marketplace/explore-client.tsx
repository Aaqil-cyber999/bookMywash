"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { List, Loader2, Map as MapIcon, MapPin, Navigation, Scale, Search, X } from "lucide-react";
import { ExploreCard } from "./explore-card";
import { ExploreFilterBar } from "./explore-filter-bar";
import { ExploreFiltersModal } from "./explore-filters";
import { ExploreMapPanel } from "./explore-map";
import { CompareModal } from "./compare-modal";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { EmptyState } from "@/components/ui/card";
import { usePrefs } from "@/components/providers/app-prefs";
import { SRI_LANKA_CITIES } from "@/lib/constants";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0, width: 280 });
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  function updateDropPos() {
    const el = searchBoxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setDropPos({ top: r.bottom + 6, left: r.left, width: r.width });
  }

  useEffect(() => {
    if (!searchOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchBoxRef.current?.contains(target) || dropRef.current?.contains(target)) return;
      setSearchOpen(false);
    };
    const onMove = () => updateDropPos();
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [searchOpen]);

  async function resolveCityName(lat: number, lng: number): Promise<string> {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { "Accept-Language": "en" } }
      );
      if (res.ok) {
        const data = await res.json();
        const addr = data?.address ?? {};
        const name = addr.city || addr.town || addr.suburb || addr.village || addr.municipality || addr.state_district;
        if (name) return String(name);
      }
    } catch {
      // Fallback to nearest city below
    }
    let nearest = SRI_LANKA_CITIES[0];
    let best = Infinity;
    for (const c of SRI_LANKA_CITIES) {
      const d = calculateDistanceKm(lat, lng, c.lat, c.lng);
      if (d < best) {
        best = d;
        nearest = c;
      }
    }
    return nearest.name;
  }

  useEffect(() => {
    const la = Number(initial.lat);
    const ln = Number(initial.lng);
    if (!Number.isFinite(la) || !Number.isFinite(ln) || la === 0 || ln === 0) return;
    if (initial.q) return;
    let active = true;
    setLocating(true);
    resolveCityName(la, ln).then((cityName) => {
      if (!active) return;
      setDetectedCity(cityName);
      setQ(cityName);
      setLocating(false);
    });
    return () => {
      active = false;
    };
  }, [initial.lat, initial.lng, initial.q]);

  function locateMe() {
    setSearchOpen(false);
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        setCity("");
        setSort("distance");
        const cityName = await resolveCityName(lat, lng);
        setDetectedCity(cityName);
        setQ(cityName);
        setLocating(false);
      },
      () => {
        setUserCoords({ lat: 6.9271, lng: 79.8612 });
        setCity("");
        setDetectedCity("Colombo");
        setQ("Colombo");
        setSort("distance");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  const matchedCities = cities.filter(
    (c) => !q.trim() || q === detectedCity || c.toLowerCase().includes(q.trim().toLowerCase())
  );

  function resetFilters() {
    setQ(""); setDetectedCity(null); setCategory(""); setCity(""); setMaxPrice(70000); setMinRating(0);
    setOpenOnly(false); setFacilities([]); setSort("popularity");
  }

  const activeFilterCount =
    (city ? 1 : 0) + (maxPrice < 70000 ? 1 : 0) + (minRating > 0 ? 1 : 0) + (openOnly ? 1 : 0) + facilities.length;

  const filtered = useMemo(() => {
    const refLat = userCoords?.lat ?? 6.9271;
    const refLng = userCoords?.lng ?? 79.8612;
    const query = detectedCity && q === detectedCity ? "" : q.trim().toLowerCase();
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
  }, [shops, userCoords, q, detectedCity, category, city, maxPrice, minRating, openOnly, facilities, sort]);

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id]
    );
  }

  const comparedShops = filtered.filter((s) => compareIds.includes(s.id));

  return (
    <div className="min-h-screen overflow-x-clip bg-white dark:bg-[#060a14]">
      {/* Compact inline search header */}
      <div className="border-b border-ink-100 bg-white dark:border-white/10 dark:bg-[#060a14]">
        <div className="container-page flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:py-5">
          <div className="min-w-0">
            <BackButton fallbackHref="/" className="mb-2" />
            <h1 className="font-display text-xl font-bold text-ink-900 sm:text-3xl">
              {city ? `${city}` : t.discoverTitle}
            </h1>
            <p className="text-xs text-ink-500 sm:text-sm">
              {filtered.length} {t.verifiedReady}
            </p>
          </div>
          <div ref={searchBoxRef} className="relative w-full min-w-0 sm:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onFocus={() => {
                updateDropPos();
                setSearchOpen(true);
              }}
              onChange={(e) => {
                setQ(e.target.value);
                setDetectedCity(null);
                setCity("");
                updateDropPos();
                setSearchOpen(true);
              }}
              placeholder={t.searchExplorePh}
              className="h-11 w-full rounded-full border border-ink-200 bg-ink-50/70 pl-10 pr-9 text-base text-ink-900 placeholder:text-ink-400 shadow-sm transition focus:border-aqua-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-aqua-400/15 sm:text-sm"
            />
            {locating && <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-aqua-600" />}
          </div>
          {mounted &&
            createPortal(
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    ref={dropRef}
                    style={{ top: dropPos.top, left: dropPos.left, width: dropPos.width }}
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed z-[9999] max-h-64 overflow-y-auto rounded-2xl border border-ink-200/80 bg-white/95 p-1.5 shadow-[0_24px_60px_-16px_rgba(10,16,32,0.28)] backdrop-blur-2xl dark:border-white/20 dark:bg-ink-900/95"
                  >
                    <button
                      type="button"
                      onClick={locateMe}
                      className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl bg-aqua-400/15 px-3 py-2 text-left text-xs font-bold text-aqua-700 transition hover:bg-aqua-400 hover:text-ink-950 dark:text-aqua-300"
                    >
                      <Navigation className="h-3.5 w-3.5 shrink-0" />
                      {t.myLocation}
                    </button>
                    <div className="my-1 h-px bg-ink-100 dark:bg-white/10" />
                    {matchedCities.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setCity(c);
                          setDetectedCity(null);
                          setQ(c);
                          setSearchOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink-700 transition hover:bg-ink-50 hover:text-ink-900 dark:text-white/85 dark:hover:bg-white/12"
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        {c}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body
            )}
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
      <div className="mx-auto w-full max-w-7xl px-4 py-4 pb-28 sm:px-6 sm:py-6 lg:px-8">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-ink-100 bg-ink-50/40">
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title={t.noMatch}
              action={<Button onClick={resetFilters}>{t.clearFilters}</Button>}
            />
          </div>
        ) : (
          <div className={cn("grid w-full min-w-0 gap-6", showMap && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
            <div className={cn("grid w-full min-w-0 grid-cols-1 gap-3", !showMap && "md:grid-cols-2")}>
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
