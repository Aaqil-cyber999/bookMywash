"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Mail, Phone, Users } from "lucide-react";
import { Avatar, Stars } from "@/components/ui/card";
import { FadeIn } from "@/components/ui/motion";
import { cn, formatLkr } from "@/lib/utils";
import type { OpeningHours } from "@/lib/availability";

const DAY_LABELS: [string, string][] = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"],
  ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"],
];
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function ShopQuickTabs() {
  const tabs = [
    ["#services", "Services"],
    ["#hours", "Hours & Map"],
    ["#team", "Team"],
    ["#reviews", "Reviews"],
    ["#about", "About & Perks"],
  ];
  return (
    <div className="sticky top-[74px] z-20 border-b border-ink-100 bg-white/90 backdrop-blur-xl sm:top-[84px] dark:border-white/10 dark:bg-[#060a14]/90">
      <div className="container-page no-scrollbar flex gap-2 overflow-x-auto py-2.5">
        {tabs.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="shrink-0 rounded-full border border-ink-200/80 px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-ink-900 hover:bg-ink-900 hover:text-white dark:border-white/15 dark:text-ink-200 dark:hover:bg-aqua-400 dark:hover:text-ink-950"
          >
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}

export function ShopServicesMenu({
  shopSlug,
  services,
}: {
  shopSlug: string;
  services: { id: string; name: string; description: string; priceLkr: number; durationMinutes: number; imageUrl: string | null; categoryName: string }[];
}) {
  return (
    <FadeIn>
      <section id="services" className="scroll-mt-36">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-900">Services menu</h2>
            <p className="text-xs text-ink-400">{services.length} packages · prices in LKR</p>
          </div>
        </div>
        <div className="space-y-2.5">
          {services.map((s) => (
            <Link
              key={s.id}
              href={`/book/${shopSlug}?service=${s.id}`}
              className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 transition-all hover:border-aqua-400/70 hover:shadow-card sm:gap-4 sm:p-4 dark:border-white/10 dark:bg-[#0e1629]"
            >
              {s.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.imageUrl} alt={s.name} className="hidden h-16 w-22 shrink-0 rounded-xl object-cover sm:block" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-ink-900 sm:text-base">{s.name}</h3>
                  <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-semibold text-ink-500 dark:bg-white/10 dark:text-ink-300">
                    {s.categoryName}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-ink-500 sm:text-sm">{s.description}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-ink-400">
                  <Clock className="h-3 w-3 text-aqua-600" /> {s.durationMinutes} min
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="font-display text-sm font-bold text-ink-900 sm:text-base">{formatLkr(s.priceLkr)}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-ink-900 px-3 py-1 text-[11px] font-semibold text-white transition group-hover:bg-aqua-400 group-hover:text-ink-950 dark:bg-aqua-400 dark:text-ink-950">
                  Book <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}

export function ShopAboutBlock({
  name,
  description,
  phone,
  email,
  facilities,
}: {
  name: string;
  description: string;
  phone: string;
  email: string;
  facilities: string[];
}) {
  return (
    <FadeIn>
      <section id="about" className="scroll-mt-36 border-t border-ink-100 pt-10 dark:border-white/10">
        <h2 className="font-display text-2xl font-bold text-ink-900">About {name}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">{description}</p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a href={`tel:${phone}`} className="inline-flex max-w-full items-center gap-2 break-all rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-800 transition hover:border-aqua-500 hover:text-aqua-700 dark:border-white/15 dark:bg-white/5 dark:text-white">
            <Phone className="h-3.5 w-3.5 shrink-0 text-aqua-600" /> {phone}
          </a>
          <a href={`mailto:${email}`} className="inline-flex max-w-full items-center gap-2 break-all rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-800 transition hover:border-aqua-500 hover:text-aqua-700 dark:border-white/15 dark:bg-white/5 dark:text-white">
            <Mail className="h-3.5 w-3.5 shrink-0 text-aqua-600" /> {email}
          </a>
        </div>

        {facilities.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {facilities.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-700 dark:bg-white/10 dark:text-ink-200"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-aqua-600" /> {f}
              </span>
            ))}
          </div>
        )}
      </section>
    </FadeIn>
  );
}

export function ShopHoursMapBlock({
  name,
  hours,
  latitude,
  longitude,
}: {
  name: string;
  hours: OpeningHours;
  latitude: number;
  longitude: number;
}) {
  const todayKey = DAY_KEYS[new Date().getDay()];
  return (
    <FadeIn>
      <section id="hours" className="scroll-mt-36 border-t border-ink-100 pt-10 dark:border-white/10">
        <h2 className="mb-5 font-display text-2xl font-bold text-ink-900">Opening hours &amp; location</h2>
        <div className="grid min-w-0 gap-5 md:grid-cols-[0.9fr_1.1fr]">
          <ul className="min-w-0 space-y-2 rounded-2xl border border-ink-100 bg-white p-4 text-xs sm:p-5 sm:text-sm dark:border-white/10 dark:bg-[#0e1629]">
            {DAY_LABELS.map(([k, label]) => {
              const h = hours[k];
              const isToday = k === todayKey;
              return (
                <li
                  key={k}
                  className={cn(
                    "flex justify-between rounded-lg px-2.5 py-1.5",
                    isToday && "bg-aqua-400/15 font-bold text-aqua-700 dark:text-aqua-300"
                  )}
                >
                  <span>{label}{isToday && " · Today"}</span>
                  <span>{!h || h.closed ? "Closed" : `${h.open} – ${h.close}`}</span>
                </li>
              );
            })}
          </ul>
          <div className="min-w-0 overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 dark:border-white/10">
            <iframe
              title={`Map for ${name}`}
              className="h-full min-h-[260px] w-full border-0"
              loading="lazy"
              src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
            />
          </div>
        </div>
      </section>
    </FadeIn>
  );
}

export function ShopTeamBlock({
  employees,
}: {
  employees: { id: string; name: string; role: string; avatarUrl: string | null }[];
}) {
  if (!employees.length) return null;
  return (
    <FadeIn>
      <section id="team" className="scroll-mt-36 border-t border-ink-100 pt-10 dark:border-white/10">
        <h2 className="mb-5 flex items-center gap-2 font-display text-2xl font-bold text-ink-900">
          <Users className="h-5 w-5 text-aqua-600" /> Specialists
        </h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {employees.map((e) => (
            <div key={e.id} className="flex w-44 shrink-0 flex-col items-center rounded-2xl border border-ink-100 bg-white p-4 text-center dark:border-white/10 dark:bg-[#0e1629]">
              <Avatar name={e.name} src={e.avatarUrl} size={52} />
              <p className="mt-2.5 truncate w-full text-sm font-bold text-ink-900">{e.name}</p>
              <p className="truncate w-full text-xs text-ink-400">{e.role}</p>
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}

export function ShopReviewsBlock({
  shopName,
  ratingAvg,
  reviewCount,
  reviews,
}: {
  shopName: string;
  ratingAvg: number;
  reviewCount: number;
  reviews: { id: string; rating: number; comment: string; ownerReply: string | null; createdAt: Date; customer: { name: string; avatarUrl: string | null } }[];
}) {
  return (
    <FadeIn>
      <section id="reviews" className="scroll-mt-36 border-t border-ink-100 pt-10 dark:border-white/10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-ink-900">Reviews</h2>
          <div className="flex items-center gap-2">
            <Stars rating={ratingAvg} size={16} />
            <span className="text-sm font-bold text-ink-900">{ratingAvg.toFixed(1)}</span>
            <span className="text-xs text-ink-400">({reviewCount})</span>
          </div>
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-ink-400">No reviews yet. Be the first to review after your wash!</p>
        ) : (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {reviews.map((r) => (
              <div key={r.id} className="min-w-0 rounded-2xl border border-ink-100 bg-white p-4 sm:p-5 dark:border-white/10 dark:bg-[#0e1629]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={r.customer.name} src={r.customer.avatarUrl} size={34} />
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{r.customer.name}</p>
                      <p className="text-[11px] text-ink-400">{new Date(r.createdAt).toLocaleDateString("en-LK")}</p>
                    </div>
                  </div>
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-600 sm:text-sm">{r.comment}</p>
                {r.ownerReply && (
                  <p className="mt-3 rounded-xl bg-ink-50 p-2.5 text-[11px] text-ink-600 dark:bg-white/5 dark:text-ink-300">
                    <strong className="text-ink-900 dark:text-white">{shopName}:</strong> {r.ownerReply}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </FadeIn>
  );
}
