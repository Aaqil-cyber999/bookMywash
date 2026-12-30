"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, MapPin, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("q", location);
    if (category) params.set("category", category);
    if (date) params.set("date", date);
    router.push(`/explore?${params.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "grid gap-2 rounded-3xl border border-white/15 bg-white p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] md:grid-cols-[1.3fr_1.2fr_1fr_auto]",
        className
      )}
    >
      <label className="flex cursor-text items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-ink-50">
        <MapPin className="h-5 w-5 shrink-0 text-aqua-600" />
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">Location</span>
          <input
            list="bmw-cities"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or shop name"
            className="w-full bg-transparent text-sm font-medium text-ink-900 placeholder:text-ink-400 focus:outline-none"
          />
          <datalist id="bmw-cities">
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </label>
      <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-ink-50 md:border-l md:border-ink-100">
        <Sparkles className="h-5 w-5 shrink-0 text-aqua-600" />
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">Service</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full cursor-pointer bg-transparent text-sm font-medium text-ink-900 focus:outline-none"
          >
            <option value="">Any wash service</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </label>
      <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-ink-50 md:border-l md:border-ink-100">
        <CalendarDays className="h-5 w-5 shrink-0 text-aqua-600" />
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">Date</span>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-ink-900 focus:outline-none"
          />
        </div>
      </label>
      <Button type="submit" variant="accent" size="lg" className="h-auto rounded-2xl px-7 py-4">
        <Search className="h-5 w-5" /> Search
      </Button>
    </form>
  );
}
