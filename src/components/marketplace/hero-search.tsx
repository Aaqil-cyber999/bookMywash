"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MapPin, Navigation, Search, Sparkles } from "lucide-react";
import { GlassDatePicker } from "@/components/ui/date-picker";
import { usePrefs } from "@/components/providers/app-prefs";
import { SRI_LANKA_CITIES } from "@/lib/constants";
import { calculateDistanceKm, cn } from "@/lib/utils";

export function HeroSearch({
  cities,
  categories,
  className,
}: {
  cities: string[];
  categories: { slug: string; name: string }[];
  className?: string;
}) {
  const router = useRouter();
  const { t } = usePrefs();
  const [location, setLocation] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 250 });
  const [category, setCategory] = useState("");
  const [svcOpen, setSvcOpen] = useState(false);
  const [svcPos, setSvcPos] = useState({ top: 0, left: 0, width: 250 });
  const [date, setDate] = useState("");
  const locBoxRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const svcBtnRef = useRef<HTMLButtonElement>(null);
  const svcPopRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  function updatePos() {
    const el = locBoxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ top: r.bottom + 6, left: r.left, width: r.width });
  }

  function updateSvcPos() {
    const el = svcBtnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSvcPos({ top: r.bottom + 6, left: r.left, width: r.width });
  }

  useEffect(() => {
    if (!locOpen && !svcOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (locOpen && !locBoxRef.current?.contains(target) && !popRef.current?.contains(target)) {
        setLocOpen(false);
      }
      if (svcOpen && !svcBtnRef.current?.contains(target) && !svcPopRef.current?.contains(target)) {
        setSvcOpen(false);
      }
    };
    const onMove = () => {
      if (locOpen) updatePos();
      if (svcOpen) updateSvcPos();
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [locOpen, svcOpen]);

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

  function useMyLocation() {
    setLocOpen(false);
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const lat = p.coords.latitude;
        const lng = p.coords.longitude;
        setCoords({ lat, lng });
        const cityName = await resolveCityName(lat, lng);
        setLocation(cityName);
        setLocating(false);
      },
      () => {
        setCoords({ lat: 6.9271, lng: 79.8612 });
        setLocation("Colombo");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (coords) {
      params.set("near", "1");
      params.set("lat", coords.lat.toFixed(5));
      params.set("lng", coords.lng.toFixed(5));
      params.set("sort", "distance");
    } else if (location) {
      params.set("q", location);
    }
    if (category) params.set("category", category);
    if (date) params.set("date", date);
    router.push(`/explore?${params.toString()}`);
  }

  const filteredCities = cities.filter(
    (c) => !location.trim() || location === t.myLocation || c.toLowerCase().includes(location.trim().toLowerCase())
  );

  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex flex-col gap-1.5 rounded-2xl border border-white/25 bg-white/12 p-1.5 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-2xl backdrop-saturate-150 md:flex-row md:items-center md:gap-0 md:rounded-full md:p-1.5",
        className
      )}
    >
      <div
        ref={locBoxRef}
        onClick={() => {
          updatePos();
          setLocOpen(true);
        }}
        className="flex h-9 min-w-0 cursor-text items-center gap-2 rounded-xl bg-white/10 px-3 transition hover:bg-white/15 md:h-11 md:flex-1 md:rounded-full md:bg-transparent md:px-4"
      >
        <MapPin className="h-4 w-4 shrink-0 text-aqua-300" />
        <input
          value={location}
          onFocus={() => {
            updatePos();
            setLocOpen(true);
          }}
          onChange={(e) => {
            setLocation(e.target.value);
            setCoords(null);
            updatePos();
            setLocOpen(true);
          }}
          placeholder={t.locationPlaceholder}
          className="w-full min-w-0 bg-transparent text-xs font-medium text-white placeholder:text-white/65 focus:outline-none sm:text-sm"
        />
        {locating && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-aqua-300" />}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {locOpen && (
              <motion.div
                ref={popRef}
                style={{ top: pos.top, left: pos.left, width: pos.width }}
                initial={{ opacity: 0, y: 6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="fixed z-[9999] max-h-60 overflow-y-auto rounded-2xl border border-white/25 bg-ink-900/95 p-1.5 text-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
              >
                {/* Pinned My Location option at the very top */}
                <button
                  type="button"
                  onClick={useMyLocation}
                  className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl bg-aqua-400/15 px-3 py-2 text-left text-xs font-bold text-aqua-300 transition hover:bg-aqua-400 hover:text-ink-950"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" />
                  {t.myLocation}
                </button>
                <div className="my-1 h-px bg-white/10" />
                {filteredCities.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setLocation(c);
                      setCoords(null);
                      setLocOpen(false);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-white/85 transition hover:bg-white/12 hover:text-white"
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

      <span className="hidden h-6 w-px shrink-0 bg-white/20 md:block" aria-hidden="true" />

      {/* Wash service & Date in one clean horizontal row on desktop */}
      <div className="flex min-w-0 flex-col gap-1.5 md:flex-row md:items-center md:gap-0">
        <button
          ref={svcBtnRef}
          type="button"
          onClick={() => {
            setLocOpen(false);
            updateSvcPos();
            setSvcOpen((o) => !o);
          }}
          className="flex h-9 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 text-left transition hover:bg-white/15 md:h-11 md:w-44 md:rounded-full md:bg-transparent md:px-3.5"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-aqua-300" />
          <span className={cn("truncate text-xs font-medium", category ? "text-white" : "text-white/75")}>
            {categories.find((c) => c.slug === category)?.name ?? t.anyService}
          </span>
        </button>

        {mounted &&
          createPortal(
            <AnimatePresence>
              {svcOpen && (
                <motion.div
                  ref={svcPopRef}
                  style={{ top: svcPos.top, left: svcPos.left, width: svcPos.width }}
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="fixed z-[9999] max-h-60 overflow-y-auto rounded-2xl border border-white/25 bg-ink-900/95 p-1.5 text-white shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("");
                      setSvcOpen(false);
                    }}
                    className={cn(
                      "mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition",
                      category === ""
                        ? "bg-aqua-400/20 text-aqua-300"
                        : "text-white/85 hover:bg-white/12"
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    {t.anyService}
                  </button>
                  <div className="my-1 h-px bg-white/10" />
                  {categories.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => {
                        setCategory(c.slug);
                        setSvcOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition",
                        category === c.slug
                          ? "bg-aqua-400 text-ink-950 font-bold"
                          : "text-white/85 hover:bg-white/12 hover:text-white"
                      )}
                    >
                      {c.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}

        <span className="hidden h-6 w-px shrink-0 bg-white/20 md:block" aria-hidden="true" />

        <GlassDatePicker value={date} onChange={setDate} className="md:w-36" />
      </div>

      <button
        type="submit"
        className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-aqua-400 px-5 text-xs font-bold text-ink-950 shadow-glow transition hover:bg-aqua-300 active:scale-[0.98] md:ml-1 md:h-11 md:rounded-full md:px-6 md:text-sm"
      >
        <Search className="h-3.5 w-3.5" /> {t.search}
      </button>
    </form>
  );
}
