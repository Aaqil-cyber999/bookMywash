"use client";

import { Button } from "@/components/ui/button";
import { Checkbox, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { SHOP_FACILITIES } from "@/lib/constants";
import { cn, formatLkr } from "@/lib/utils";

export function ExploreFiltersModal({
  open,
  onClose,
  cities,
  city,
  maxPrice,
  minRating,
  openOnly,
  facilities,
  resultCount,
  onCity,
  onMaxPrice,
  onMinRating,
  onOpenOnly,
  onToggleFacility,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  cities: string[];
  city: string;
  maxPrice: number;
  minRating: number;
  openOnly: boolean;
  facilities: string[];
  resultCount: number;
  onCity: (v: string) => void;
  onMaxPrice: (v: number) => void;
  onMinRating: (v: number) => void;
  onOpenOnly: (v: boolean) => void;
  onToggleFacility: (f: string) => void;
  onReset: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Refine your search"
      description="Filter studios by location, price, rating and amenities."
      size="md"
      footer={
        <div className="flex w-full items-center justify-between">
          <button onClick={onReset} className="cursor-pointer text-sm font-semibold text-ink-500 underline hover:text-ink-900">
            Clear all
          </button>
          <Button variant="primary" onClick={onClose}>
            Show {resultCount} {resultCount === 1 ? "studio" : "studios"}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">City</p>
          <Select value={city} onChange={(e) => onCity(e.target.value)}>
            <option value="">Anywhere in Sri Lanka</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wider text-ink-400">Max starting price</span>
            <span className="font-bold text-ink-900">{formatLkr(maxPrice)}</span>
          </div>
          <input
            type="range"
            min={1000}
            max={70000}
            step={1000}
            value={maxPrice}
            onChange={(e) => onMaxPrice(Number(e.target.value))}
            className="w-full accent-aqua-500"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">Minimum rating</p>
          <div className="flex flex-wrap gap-2">
            {[0, 3.5, 4, 4.5].map((r) => (
              <button
                key={r}
                onClick={() => onMinRating(r)}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition",
                  minRating === r ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 text-ink-600 hover:bg-ink-50"
                )}
              >
                {r === 0 ? "Any rating" : `${r}+ ★`}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
          <Checkbox checked={openOnly} onChange={onOpenOnly} label="Show only studios open right now" />
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-400">Amenities &amp; facilities</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SHOP_FACILITIES.map((f) => (
              <Checkbox
                key={f}
                checked={facilities.includes(f)}
                onChange={() => onToggleFacility(f)}
                label={<span className="text-xs">{f}</span>}
              />
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
