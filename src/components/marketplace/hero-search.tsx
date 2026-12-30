"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Loader2, MapPin, Navigation, Search, Sparkles } from "lucide-react";
import { usePrefs } from "@/components/providers/app-prefs";
import { cn } from "@/lib/utils";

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
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocation(t.myLocation);
        setLocating(false);
      },
      () => {
        setCoords({ lat: 6.9271, lng: 79.8612 });
        setLocation(t.myLocation);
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

  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid grid-cols-2 gap-1.5 rounded-2xl border border-white/25 bg-white/12 p-1.5 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-2xl backdrop-saturate-150 sm:gap-2 sm:rounded-3xl sm:p-2 md:grid-cols-[1.35fr_1.1fr_0.9fr_auto]",
        className
      )}
    >
      <div className="col-span-2 flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-1.5 transition hover:bg-white/15 sm:rounded-2xl sm:px-4 sm:py-2.5 md:col-span-1">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-aqua-300 sm:h-5 sm:w-5" />
        <div className="min-w-0 flex-1">
          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-white/65 sm:block">
            {t.location}
          </span>
          <input
            list="bmw-cities"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setCoords(null);
            }}
            placeholder={t.locationPlaceholder}
            className="w-full bg-transparent text-xs font-medium text-white placeholder:text-white/60 focus:outline-none sm:text-sm"
          />
          <datalist id="bmw-cities">
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <button
          type="button"
          onClick={useMyLocation}
          title={t.myLocation}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2 py-1 text-[10px] font-semibold text-aqua-300 transition hover:bg-aqua-400 hover:text-ink-950 sm:px-2.5 sm:text-[11px]"
        >
          {locating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Navigation className="h-3 w-3" />}
          <span className="hidden sm:inline">{locating ? t.locating : t.myLocation}</span>
        </button>
      </div>

      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 transition hover:bg-white/15 sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-2.5">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-aqua-300 sm:h-5 sm:w-5" />
        <div className="min-w-0 flex-1">
          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-white/65 sm:block">
            {t.service}
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full cursor-pointer bg-transparent text-[11px] font-medium text-white focus:outline-none sm:text-sm"
          >
            <option value="" className="text-ink-900">{t.anyService}</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug} className="text-ink-900">{c.name}</option>
            ))}
          </select>
        </div>
      </label>

      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 transition hover:bg-white/15 sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-2.5">
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-aqua-300 sm:h-5 sm:w-5" />
        <div className="min-w-0 flex-1">
          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-white/65 sm:block">
            {t.date}
          </span>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent text-[11px] font-medium text-white focus:outline-none sm:text-sm [color-scheme:dark]"
          />
        </div>
      </label>

      <button
        type="submit"
        className="col-span-2 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-aqua-400 px-5 text-xs font-bold text-ink-950 shadow-glow transition hover:bg-aqua-300 active:scale-[0.98] sm:h-auto sm:rounded-2xl sm:px-7 sm:text-sm md:col-span-1"
      >
        <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {t.search}
      </button>
    </form>
  );
}
