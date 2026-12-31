import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { formatLkr } from "@/lib/utils";

export function BookingSummary({
  shop,
  vehicleLabel,
  date,
  startTime,
  totalDuration,
  service,
  addons,
  coupon,
  pointsDiscount,
  total,
}: {
  shop: { name: string; city: string; coverImageUrl: string };
  vehicleLabel: string;
  date: string;
  startTime: string;
  totalDuration: number;
  service?: { name: string; priceLkr: number };
  addons: { id: string; name: string; priceLkr: number }[];
  coupon: { code: string; discountLkr: number } | null;
  pointsDiscount: number;
  total: number;
}) {
  return (
    <aside className="h-fit rounded-3xl border border-ink-100 bg-white p-6 shadow-card lg:sticky lg:top-24">
      <div className="flex gap-3 border-b border-ink-100 pb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shop.coverImageUrl} alt={shop.name} className="h-16 w-20 rounded-xl object-cover" />
        <div>
          <h3 className="text-sm font-bold text-ink-900">{shop.name}</h3>
          <p className="text-xs text-ink-400">{shop.city}</p>
          <Badge tone="aqua" className="mt-1">Instant ref</Badge>
        </div>
      </div>
      <div className="space-y-2.5 border-b border-ink-100 py-4 text-sm">
        <div className="flex justify-between"><span className="text-ink-500">Vehicle</span><span className="font-medium text-ink-900">{vehicleLabel}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Date &amp; time</span><span className="font-medium text-ink-900">{date} {startTime ? `· ${startTime}` : ""}</span></div>
        <div className="flex justify-between"><span className="text-ink-500">Est. duration</span><span className="font-medium text-ink-900">{totalDuration > 0 ? `${totalDuration} min` : "—"}</span></div>
      </div>
      <div className="space-y-2 border-b border-ink-100 py-4 text-sm">
        {service ? (
          <div className="flex justify-between"><span className="text-ink-600">{service.name}</span><span className="font-medium">{formatLkr(service.priceLkr)}</span></div>
        ) : (
          <p className="text-xs text-ink-400">No service selected yet</p>
        )}
        {addons.map((a) => <div key={a.id} className="flex justify-between text-ink-500"><span>+ {a.name}</span><span>{formatLkr(a.priceLkr)}</span></div>)}
        {coupon && <div className="flex justify-between text-emerald-600"><span>Coupon ({coupon.code})</span><span>-{formatLkr(coupon.discountLkr)}</span></div>}
        {pointsDiscount > 0 && <div className="flex justify-between text-emerald-600"><span>Loyalty points</span><span>-{formatLkr(pointsDiscount)}</span></div>}
      </div>
      <div className="flex items-baseline justify-between pt-4">
        <span className="font-semibold text-ink-900">Total</span>
        <span className="font-display text-2xl font-bold text-ink-900">{service ? formatLkr(total) : "—"}</span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
        <ShieldCheck className="h-4 w-4 text-aqua-600" /> Free cancellation up to 2 hours prior
      </p>
    </aside>
  );
}
