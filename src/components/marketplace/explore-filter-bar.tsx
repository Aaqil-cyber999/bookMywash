"use client";

import { Navigation, SlidersHorizontal, Sparkles } from "lucide-react";
import { usePrefs } from "@/components/providers/app-prefs";
import { cn } from "@/lib/utils";

export function ExploreFilterBar({
  categories,
  category,
  openOnly,
  minRating,
  maxPrice,
  sort,
  activeFilterCount,
  onCategory,
  onToggleOpen,
  onToggleTopRated,
  onToggleBudget,
  onSort,
  onLocate,
  onOpenModal,
}: {
  categories: { slug: string; name: string }[];
  category: string;
  openOnly: boolean;
  minRating: number;
  maxPrice: number;
  sort: string;
  activeFilterCount: number;
  onCategory: (slug: string) => void;
  onToggleOpen: () => void;
  onToggleTopRated: () => void;
  onToggleBudget: () => void;
  onSort: (v: string) => void;
  onLocate: () => void;
  onOpenModal: () => void;
}) {
  const { t } = usePrefs();
  return (
    <div className="sticky top-[74px] z-30 overflow-x-clip border-b border-ink-100 bg-white/95 backdrop-blur-xl sm:top-[88px] dark:border-white/10 dark:bg-[#060a14]/95">
      <div className="container-page flex min-w-0 items-center gap-2 py-2.5 sm:gap-3 sm:py-3">
        {/* Horizontal category pills (Airbnb/Fresha style) */}
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5">
          <button
            onClick={() => onCategory("")}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition",
              category === ""
                ? "border-ink-900 bg-ink-900 text-white shadow-sm"
                : "border-ink-200 bg-white text-ink-600 hover:border-ink-400 hover:text-ink-900"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> {t.allServicesChip}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => onCategory(category === c.slug ? "" : c.slug)}
              className={cn(
                "shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition",
                category === c.slug
                  ? "border-ink-900 bg-ink-900 text-white shadow-sm"
                  : "border-ink-200 bg-white text-ink-600 hover:border-ink-400 hover:text-ink-900"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Right compact controls */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <div className="h-6 w-px bg-ink-200" />
          <QuickChip active={openOnly} onClick={onToggleOpen}>{t.openNow}</QuickChip>
          <QuickChip active={minRating >= 4.5} onClick={onToggleTopRated}>4.5+ ★</QuickChip>
          <QuickChip active={maxPrice <= 3000} onClick={onToggleBudget}>{t.under3k}</QuickChip>
          <button
            onClick={onLocate}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 transition hover:border-aqua-500 hover:text-aqua-700"
          >
            <Navigation className="h-3.5 w-3.5 text-aqua-600" /> {t.nearMe}
          </button>
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            aria-label="Sort shops"
            className="h-9 cursor-pointer rounded-full border border-ink-200 bg-white px-3.5 text-xs font-semibold text-ink-700 focus:border-aqua-500 focus:outline-none"
          >
            <option value="popularity">Popular</option>
            <option value="rating">Top rated</option>
            <option value="price_asc">Lowest price</option>
            <option value="distance">Nearest</option>
          </select>
        </div>

        <button
          onClick={onOpenModal}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-ink-900 bg-white px-4 py-2 text-xs font-semibold text-ink-900 transition hover:bg-ink-50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {t.filters}
          {activeFilterCount > 0 && (
            <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-aqua-500 px-1 text-[10px] font-bold text-ink-950">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

function QuickChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition",
        active
          ? "border-aqua-500 bg-aqua-400/15 text-aqua-700"
          : "border-ink-200 bg-white text-ink-600 hover:border-ink-400"
      )}
    >
      {children}
    </button>
  );
}
