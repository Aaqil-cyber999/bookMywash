"use client";

import Link from "next/link";
import { ArrowRight, Check, Scale, X } from "lucide-react";
import { Modal } from "@/components/ui/overlay";
import { GoogleRatingBadge } from "@/components/ui/google-rating";
import { formatLkr } from "@/lib/utils";
import type { ShopCardData } from "@/lib/queries";

export function CompareModal({
  open,
  onClose,
  shops,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  shops: (ShopCardData & { distanceKm: number })[];
  onRemove: (id: string) => void;
}) {
  const allFacilities = [...new Set(shops.flatMap((s) => s.facilities))].slice(0, 8);
  const lowestPrice = Math.min(...shops.map((s) => s.startingPrice));
  const bestRating = Math.max(...shops.map((s) => s.ratingAvg));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={
        <span className="inline-flex items-center gap-2">
          <Scale className="h-5 w-5 text-aqua-600" /> Compare wash studios
        </span>
      }
      description="Side-by-side prices, ratings, distance and facilities."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="w-36 pb-4 pr-3 text-xs font-semibold uppercase tracking-wider text-ink-400" />
              {shops.map((s) => (
                <th key={s.id} className="min-w-[170px] pb-4 px-2 align-top">
                  <div className="relative overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.coverImageUrl} alt={s.name} className="aspect-[16/10] w-full object-cover" />
                    <button
                      onClick={() => onRemove(s.id)}
                      aria-label={`Remove ${s.name}`}
                      className="absolute right-2 top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-ink-950/75 text-white hover:bg-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 truncate font-bold text-ink-900">{s.name}</p>
                  <p className="text-xs font-normal text-ink-400">{s.city}</p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            <tr>
              <td className="py-3 pr-3 text-xs font-semibold text-ink-500">Rating</td>
              {shops.map((s) => (
                <td key={s.id} className="px-2 py-3">
                  <GoogleRatingBadge rating={s.ratingAvg} count={s.reviewCount} />
                  {s.ratingAvg === bestRating && shops.length > 1 && (
                    <span className="ml-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Top
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-3 text-xs font-semibold text-ink-500">Starting price</td>
              {shops.map((s) => (
                <td key={s.id} className="px-2 py-3 font-bold text-ink-900">
                  {formatLkr(s.startingPrice)}
                  {s.startingPrice === lowestPrice && shops.length > 1 && (
                    <span className="ml-1.5 rounded-full bg-aqua-400/20 px-2 py-0.5 text-[10px] font-bold text-aqua-700">
                      Best
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-3 text-xs font-semibold text-ink-500">Distance</td>
              {shops.map((s) => (
                <td key={s.id} className="px-2 py-3 text-ink-700">{s.distanceKm} km away</td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-3 text-xs font-semibold text-ink-500">Status</td>
              {shops.map((s) => (
                <td key={s.id} className="px-2 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.isOpen ? "bg-emerald-500/15 text-emerald-700" : "bg-ink-100 text-ink-500"}`}>
                    {s.isOpen ? "Open now" : "Closed"}
                  </span>
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-3 text-xs font-semibold text-ink-500">Services</td>
              {shops.map((s) => (
                <td key={s.id} className="px-2 py-3 text-ink-700">{s.services.length} services</td>
              ))}
            </tr>
            {allFacilities.map((f) => (
              <tr key={f}>
                <td className="py-2.5 pr-3 text-xs text-ink-500">{f}</td>
                {shops.map((s) => (
                  <td key={s.id} className="px-2 py-2.5">
                    {s.facilities.includes(f) ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <span className="text-ink-300">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="pt-4" />
              {shops.map((s) => (
                <td key={s.id} className="px-2 pt-4">
                  <Link
                    href={`/shops/${s.slug}`}
                    onClick={onClose}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-aqua-400 hover:text-ink-950"
                  >
                    Book now <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
