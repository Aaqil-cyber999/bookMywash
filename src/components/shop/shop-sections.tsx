import Link from "next/link";
import { CheckCircle2, Clock, Users } from "lucide-react";
import { Avatar, Badge, Stars } from "@/components/ui/card";
import { FadeIn } from "@/components/ui/motion";
import { formatLkr } from "@/lib/utils";
import type { OpeningHours } from "@/lib/availability";

const DAY_LABELS: [string, string][] = [
  ["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"],
  ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"],
];

export function ShopGallery({ name, images }: { name: string; images: string[] }) {
  return (
    <FadeIn className="grid gap-3 overflow-hidden rounded-3xl md:grid-cols-4 md:grid-rows-2">
      <div className="relative aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[420px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[0]} alt={name} className="h-full w-full object-cover transition duration-700 hover:scale-105" />
      </div>
      {images.slice(1, 5).map((url, idx) => (
        <div key={url + idx} className="relative hidden aspect-[4/3] overflow-hidden md:block md:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={`${name} photo ${idx + 2}`} className="h-full w-full object-cover transition duration-700 hover:scale-105" />
        </div>
      ))}
    </FadeIn>
  );
}

export function ShopServicesSection({
  shopSlug,
  services,
}: {
  shopSlug: string;
  services: { id: string; name: string; description: string; priceLkr: number; durationMinutes: number; imageUrl: string | null; categoryName: string }[];
}) {
  return (
    <FadeIn>
      <section className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-ink-900">Available wash services</h2>
        <p className="mt-1 text-sm text-ink-400">All prices shown in Sri Lankan Rupees (LKR).</p>
        <div className="mt-6 divide-y divide-ink-100">
          {services.map((s) => (
            <div key={s.id} className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {s.imageUrl && <img src={s.imageUrl} alt={s.name} className="h-20 w-28 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-ink-900">{s.name}</h3>
                  <Badge tone="neutral">{s.categoryName}</Badge>
                </div>
                <p className="mt-1 text-sm text-ink-500">{s.description}</p>
                <p className="mt-1.5 flex items-center gap-1 text-xs text-ink-400"><Clock className="h-3.5 w-3.5" /> Est. {s.durationMinutes} min</p>
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="font-display text-lg font-bold text-ink-900">{formatLkr(s.priceLkr)}</p>
                <Link href={`/book/${shopSlug}?service=${s.id}`} className="rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-aqua-400 hover:text-ink-950">
                  Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}

export function ShopHoursMapSection({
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
  return (
    <FadeIn>
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-ink-100 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-ink-900">Opening hours</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {DAY_LABELS.map(([k, label]) => {
              const h = hours[k];
              return (
                <li key={k} className="flex justify-between">
                  <span className="text-ink-500">{label}</span>
                  <span className="font-medium text-ink-900">{!h || h.closed ? "Closed" : `${h.open} – ${h.close}`}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
          <iframe title={`Map for ${name}`} className="h-full min-h-[260px] w-full border-0" loading="lazy" src={`https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`} />
        </div>
      </section>
    </FadeIn>
  );
}

export function ShopFacilitiesAndTeam({
  facilities,
  employees,
}: {
  facilities: string[];
  employees: { id: string; name: string; role: string; avatarUrl: string | null }[];
}) {
  return (
    <>
      {facilities.length > 0 && (
        <FadeIn>
          <section className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink-900">Facilities &amp; amenities</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {facilities.map((f) => (
                <div key={f} className="flex items-center gap-2.5 text-sm text-ink-700"><CheckCircle2 className="h-4.5 w-4.5 text-aqua-600" /> {f}</div>
              ))}
            </div>
          </section>
        </FadeIn>
      )}
      {employees.length > 0 && (
        <FadeIn>
          <section className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink-900"><Users className="h-5 w-5 text-aqua-600" /> Meet the team</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {employees.map((e) => (
                <div key={e.id} className="flex items-center gap-3 rounded-2xl border border-ink-100 p-3.5">
                  <Avatar name={e.name} src={e.avatarUrl} size={44} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">{e.name}</p>
                    <p className="truncate text-xs text-ink-400">{e.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </FadeIn>
      )}
    </>
  );
}

export function ShopReviewsSection({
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
      <section className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink-900">Customer reviews</h2>
          <div className="flex items-center gap-2">
            <Stars rating={ratingAvg} size={16} />
            <span className="text-sm font-bold text-ink-900">{ratingAvg.toFixed(1)}</span>
            <span className="text-xs text-ink-400">({reviewCount})</span>
          </div>
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-ink-400">No reviews yet. Be the first to review after your wash!</p>
        ) : (
          <div className="space-y-5">
            {reviews.map((r) => (
              <div key={r.id} className="border-b border-ink-100 pb-5 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar name={r.customer.name} src={r.customer.avatarUrl} size={36} />
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{r.customer.name}</p>
                      <p className="text-xs text-ink-400">{new Date(r.createdAt).toLocaleDateString("en-LK")}</p>
                    </div>
                  </div>
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">{r.comment}</p>
                {r.ownerReply && (
                  <div className="mt-3 rounded-xl bg-ink-50 p-3 text-xs text-ink-600">
                    <span className="font-semibold text-ink-900">Reply from {shopName}: </span>{r.ownerReply}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </FadeIn>
  );
}
