"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Car, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { GlassDatePicker } from "@/components/ui/date-picker";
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
  const [serviceId, setServiceId] = useState("");
  const [vehicleType, setVehicleType] = useState("CAR");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const selected = services.find((s) => s.id === serviceId);

  function proceed() {
    const params = new URLSearchParams();
    if (serviceId) params.set("service", serviceId);
    if (vehicleType) params.set("vehicle", vehicleType);
    if (date) params.set("date", date);
    router.push(`/book/${shopSlug}?${params.toString()}`);
  }

  return (
    <>
      {/* Desktop sticky dark glass booking panel */}
      <div className="hidden rounded-3xl border border-white/10 bg-ink-950 p-6 text-white shadow-lift lg:sticky lg:top-36 lg:block">
        <div className="mb-5 flex items-baseline justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-aqua-300">
              {selected ? "Selected package" : "Reserve a bay"}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {selected ? formatLkr(selected.priceLkr) : "Select a service"}
            </p>
          </div>
          {selected && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-aqua-300">
              <Clock className="h-3.5 w-3.5" /> {selected.durationMinutes} min
            </span>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/55">
              <Sparkles className="h-3 w-3 text-aqua-300" /> Service
            </label>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="flex h-11 w-full cursor-pointer rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white focus:border-aqua-400 focus:outline-none"
            >
              <option value="" className="text-ink-900">Choose a service…</option>
              {services.map((s) => (
                <option key={s.id} value={s.id} className="text-ink-900">
                  {s.name} — {formatLkr(s.priceLkr)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/55">
              <Car className="h-3 w-3 text-aqua-300" /> Vehicle
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="flex h-11 w-full cursor-pointer rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white focus:border-aqua-400 focus:outline-none"
            >
              {VEHICLE_TYPES.map((v) => (
                <option key={v.id} value={v.id} className="text-ink-900">{v.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-white/55">
              Preferred date
            </label>
            <GlassDatePicker value={date} onChange={setDate} />
          </div>
        </div>

        <button
          type="button"
          onClick={proceed}
          disabled={!services.length}
          className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-aqua-400 text-sm font-bold text-ink-950 shadow-glow transition hover:bg-aqua-300 active:scale-[0.98] disabled:opacity-50"
        >
          Reserve slot <ArrowRight className="h-4 w-4" />
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-white/55">
          <ShieldCheck className="h-3.5 w-3.5 text-aqua-400" /> Free cancellation up to 2 hrs prior
        </p>
      </div>

      {/* Mobile sticky bottom booking bar — no price shown before selecting */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/92 px-4 py-3 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#060a14]/92">
        <button
          type="button"
          onClick={proceed}
          disabled={!services.length}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink-950 px-6 text-sm font-bold text-white shadow-lg active:scale-[0.98] dark:bg-aqua-400 dark:text-ink-950"
        >
          Book now <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </>
  );
}
