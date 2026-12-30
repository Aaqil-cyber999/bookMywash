"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Car, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { VEHICLE_TYPES } from "@/lib/constants";
import { formatLkr } from "@/lib/utils";

export function ShopBookingPanel({
  shopSlug,
  services,
}: {
  shopSlug: string;
  services: { id: string; name: string; priceLkr: number; durationMinutes: number; vehicleTypes: string[] }[];
}) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [vehicleType, setVehicleType] = useState("CAR");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const selected = services.find((s) => s.id === serviceId);
  const today = new Date().toISOString().slice(0, 10);

  function proceed() {
    const params = new URLSearchParams();
    if (serviceId) params.set("service", serviceId);
    if (vehicleType) params.set("vehicle", vehicleType);
    if (date) params.set("date", date);
    router.push(`/book/${shopSlug}?${params.toString()}`);
  }

  return (
    <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-lift lg:sticky lg:top-24">
      <div className="mb-5 flex items-baseline justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Starting from</p>
          <p className="font-display text-2xl font-bold text-ink-900">
            {selected ? formatLkr(selected.priceLkr) : "—"}
          </p>
        </div>
        {selected && (
          <span className="inline-flex items-center gap-1 rounded-full bg-aqua-400/15 px-2.5 py-1 text-xs font-semibold text-aqua-700">
            <Clock className="h-3.5 w-3.5" /> {selected.durationMinutes} min
          </span>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
            <Sparkles className="h-3.5 w-3.5 text-aqua-600" /> Service
          </label>
          <Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {formatLkr(s.priceLkr)}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
            <Car className="h-3.5 w-3.5 text-aqua-600" /> Vehicle type
          </label>
          <Select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
            {VEHICLE_TYPES.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
            <CalendarDays className="h-3.5 w-3.5 text-aqua-600" /> Preferred date
          </label>
          <input
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-sm text-ink-900 focus:border-aqua-500 focus:outline-none focus:ring-4 focus:ring-aqua-400/15"
          />
        </div>
      </div>

      <Button variant="accent" size="lg" className="mt-6 w-full" onClick={proceed} disabled={!services.length}>
        Check available slots
      </Button>
      <p className="mt-3 text-center text-xs text-ink-400">
        No payment needed to check live times. Free cancellation up to 2 hrs prior.
      </p>
    </div>
  );
}
