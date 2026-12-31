"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Images, MapPin, Navigation, Share2, X } from "lucide-react";
import { FavouriteButton } from "@/components/marketplace/shop-card";
import { GoogleRatingBadge } from "@/components/ui/google-rating";
import { useToast } from "@/components/ui/overlay";
import { cn } from "@/lib/utils";

export function ShopHeroBanner({
  shopId,
  name,
  address,
  city,
  latitude,
  longitude,
  isOpen,
  isVerified,
  rating,
  reviewCount,
  images,
  favourited,
}: {
  shopId: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  isOpen: boolean;
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  images: string[];
  favourited: boolean;
}) {
  const { toast } = useToast();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const heroImg = images[0];

  function share() {
    if (navigator.share) {
      navigator.share({ title: name, url: window.location.href }).catch(() => { });
    } else {
      navigator.clipboard?.writeText(window.location.href);
      toast({ title: "Link copied!", description: "Share this studio with friends." });
    }
  }

  return (
    <>
      {/* Clean edge-to-edge photo at the top */}
      <section className="relative h-[280px] w-full overflow-hidden bg-ink-950 sm:h-[380px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImg}
          alt={name}
          onClick={() => setLightboxIdx(0)}
          className="h-full w-full cursor-pointer object-cover object-center transition duration-700 hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/50 via-transparent to-ink-950/35" />

        {/* Top floating glass controls */}
        <div className="container-page absolute inset-x-0 top-20 z-20 flex items-center justify-between sm:top-24">
          <Link
            href="/explore"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-ink-950/45 px-4 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" /> Explore
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={share}
              aria-label="Share studio"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-ink-950/45 text-white backdrop-blur-xl transition hover:bg-white/20"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <FavouriteButton shopId={shopId} initial={favourited} className="h-10 w-10 border border-white/25 bg-white/95" />
          </div>
        </div>

        {/* Bottom-left Open now + Google rating pills on the image */}
        <div className="absolute bottom-16 left-4 z-20 flex flex-wrap items-center gap-2 sm:bottom-18 sm:left-8">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-md backdrop-blur-xl",
              isOpen ? "bg-emerald-500/90 text-white" : "bg-ink-950/70 text-white"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", isOpen ? "bg-white" : "bg-ink-300")} />
            {isOpen ? "Open now" : "Closed"}
          </span>
          <GoogleRatingBadge rating={rating} count={reviewCount} dark />
        </div>

        {/* Corner photos badge on the image */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="absolute bottom-16 right-4 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-ink-950/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl transition hover:bg-white hover:text-ink-950 sm:bottom-18 sm:right-8"
          >
            <Images className="h-3.5 w-3.5" /> {images.length} photos
          </button>
        )}
      </section>

      {/* Curved rising sheet overlapping the bottom edge of the photo */}
      <div className="relative z-10 -mt-12 rounded-t-[2rem] border-b border-ink-100 bg-white pt-5 pb-5 shadow-[0_-14px_40px_-16px_rgba(10,16,32,0.28)] sm:-mt-14 sm:rounded-t-[2.5rem] sm:pt-7 dark:border-white/10 dark:bg-[#060a14]">
        <div className="container-page">
          {/* Subtle mobile pull handle */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink-200 sm:hidden dark:bg-white/20" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 max-w-2xl">
              <h1 className="break-words font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-ink-900 sm:text-4xl">
                {name}
              </h1>
              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-ink-500 sm:items-center sm:text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua-600 sm:mt-0" />
                <span className="min-w-0">{address} · {city}</span>
              </p>
            </div>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-4 text-xs font-semibold text-ink-900 transition hover:border-aqua-500 hover:bg-aqua-400/15 hover:text-aqua-700 dark:border-white/15 dark:bg-white/10 dark:text-white"
            >
              <Navigation className="h-3.5 w-3.5 text-aqua-600" /> Directions
            </a>
          </div>

          {/* Clickable gallery thumbnail strip inside the curved sheet */}
          {images.length > 1 && (
            <div className="no-scrollbar mt-5 flex gap-2.5 overflow-x-auto pb-1">
              {images.map((url, i) => (
                <button
                  key={url + i}
                  type="button"
                  onClick={() => setLightboxIdx(i)}
                  className="group relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl sm:h-20 sm:w-32"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`${name} ${i + 1}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur-xl"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery"
              className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + images.length) % images.length);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % images.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <motion.img
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={images[lightboxIdx]}
              alt={`${name} gallery ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />
            <span className="absolute bottom-5 rounded-full bg-white/10 px-4 py-1 text-xs font-semibold text-white">
              {lightboxIdx + 1} / {images.length}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
