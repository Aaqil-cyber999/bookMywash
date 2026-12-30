"use client";

import Link from "next/link";
import { CalendarDays, Car, Clock, CreditCard, Sparkles, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/input";
import { VEHICLE_TYPES } from "@/lib/constants";
import { cn, formatLkr } from "@/lib/utils";
import type { SlotInfo } from "@/lib/availability";

export interface BookingServiceItem {
  id: string;
  name: string;
  description: string;
  priceLkr: number;
  durationMinutes: number;
  vehicleTypes: string[];
  addons: { id: string; name: string; priceLkr: number; durationMinutes: number }[];
}

export interface SavedVehicle {
  id: string;
  type: string;
  make: string;
  model: string;
  plateNumber: string;
}

export function StepVehicle(props: {
  vehicles: SavedVehicle[];
  vehicleId: string | null;
  vehicleType: string;
  vehicleMake: string;
  vehicleModel: string;
  plateNumber: string;
  saveVehicle: boolean;
  canSave: boolean;
  onSelectSaved: (v: SavedVehicle) => void;
  onChangeType: (t: string) => void;
  onChangeMake: (v: string) => void;
  onChangeModel: (v: string) => void;
  onChangePlate: (v: string) => void;
  onChangeSave: (v: boolean) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink-900">Select your vehicle</h2>
      <p className="mt-1 text-sm text-ink-500">Choose a saved vehicle or enter your vehicle details.</p>

      {props.vehicles.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">My saved vehicles</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {props.vehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => props.onSelectSaved(v)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition",
                  props.vehicleId === v.id ? "border-aqua-500 bg-aqua-400/10" : "border-ink-200 hover:border-ink-300"
                )}
              >
                <Car className="h-5 w-5 text-aqua-600" />
                <div>
                  <p className="text-sm font-semibold text-ink-900">{v.make} {v.model}</p>
                  <p className="text-xs text-ink-400">{v.plateNumber} · {v.type}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {VEHICLE_TYPES.map((vt) => (
          <button
            key={vt.id}
            type="button"
            onClick={() => props.onChangeType(vt.id)}
            className={cn(
              "cursor-pointer rounded-2xl border p-3.5 text-left transition",
              props.vehicleType === vt.id ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 hover:bg-ink-50"
            )}
          >
            <p className="text-sm font-semibold">{vt.label}</p>
            <p className={cn("mt-0.5 text-[11px]", props.vehicleType === vt.id ? "text-ink-300" : "text-ink-400")}>{vt.subtitle}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Field label="Make" required>
          <Input value={props.vehicleMake} onChange={(e) => props.onChangeMake(e.target.value)} placeholder="Toyota" />
        </Field>
        <Field label="Model" required>
          <Input value={props.vehicleModel} onChange={(e) => props.onChangeModel(e.target.value)} placeholder="Aqua / Vezel" />
        </Field>
        <Field label="Plate number" required>
          <Input value={props.plateNumber} onChange={(e) => props.onChangePlate(e.target.value.toUpperCase())} placeholder="WP CAB-4512" />
        </Field>
      </div>
      {props.canSave && !props.vehicleId && (
        <div className="mt-4">
          <Checkbox checked={props.saveVehicle} onChange={props.onChangeSave} label="Save this vehicle to my account" />
        </div>
      )}
    </div>
  );
}

export function StepService(props: {
  services: BookingServiceItem[];
  serviceId: string;
  addonIds: string[];
  onSelectService: (id: string) => void;
  onToggleAddon: (id: string) => void;
}) {
  const selected = props.services.find((s) => s.id === props.serviceId) ?? props.services[0];
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink-900">Choose service &amp; add-ons</h2>
      <p className="mt-1 text-sm text-ink-500">Pick your main package and any optional extras.</p>
      <div className="mt-5 space-y-3">
        {props.services.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => props.onSelectService(s.id)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition",
              s.id === props.serviceId ? "border-aqua-500 bg-aqua-400/10 ring-2 ring-aqua-400/20" : "border-ink-200 hover:bg-ink-50"
            )}
          >
            <div>
              <p className="text-sm font-semibold text-ink-900">{s.name}</p>
              <p className="mt-0.5 text-xs text-ink-500">{s.description}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-400">
                <Clock className="h-3 w-3" /> {s.durationMinutes} min
              </p>
            </div>
            <p className="shrink-0 font-display text-base font-bold text-ink-900">{formatLkr(s.priceLkr)}</p>
          </button>
        ))}
      </div>

      {selected && selected.addons.length > 0 && (
        <div className="mt-7">
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-ink-900">
            <Sparkles className="h-4 w-4 text-aqua-600" /> Optional add-ons
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {selected.addons.map((a) => {
              const on = props.addonIds.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => props.onToggleAddon(a.id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-xl border p-3 text-left text-sm transition",
                    on ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 hover:bg-ink-50"
                  )}
                >
                  <span>
                    <span className="block font-semibold">{a.name}</span>
                    <span className={cn("text-xs", on ? "text-ink-300" : "text-ink-400")}>+{a.durationMinutes} min</span>
                  </span>
                  <span className="font-semibold">+{formatLkr(a.priceLkr)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function StepSlot(props: {
  date: string;
  startTime: string;
  totalDuration: number;
  slots: SlotInfo[];
  closed: boolean;
  loading: boolean;
  onChangeDate: (d: string) => void;
  onSelectTime: (t: string) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink-900">Pick a date &amp; time slot</h2>
      <p className="mt-1 text-sm text-ink-500">
        Real-time bay availability for an estimated <strong>{props.totalDuration}-minute</strong> appointment.
      </p>
      <div className="mt-5 max-w-xs">
        <Field label="Appointment date" required>
          <input
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={props.date}
            onChange={(e) => props.onChangeDate(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-sm text-ink-900 focus:border-aqua-500 focus:outline-none focus:ring-4 focus:ring-aqua-400/15"
          />
        </Field>
      </div>
      <div className="mt-6">
        <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
          <CalendarDays className="h-4 w-4 text-aqua-600" /> Available slots
        </p>
        {props.loading ? (
          <p className="text-sm text-ink-400">Checking live availability…</p>
        ) : props.closed ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            This shop is closed on the selected day. Please pick another date.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {props.slots.map((s) => (
              <button
                key={s.time}
                type="button"
                disabled={!s.available}
                onClick={() => props.onSelectTime(s.time)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
                  props.startTime === s.time
                    ? "border-aqua-500 bg-aqua-400 text-ink-950 shadow-glow"
                    : s.available
                      ? "border-ink-200 bg-white text-ink-800 hover:border-ink-400"
                      : "border-ink-100 bg-ink-50 text-ink-400 line-through"
                )}
              >
                {s.time}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StepDetails(props: {
  shopSlug: string;
  signedIn: boolean;
  customerName: string;
  customerPhone: string;
  notes: string;
  onChangeName: (v: string) => void;
  onChangePhone: (v: string) => void;
  onChangeNotes: (v: string) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink-900">Your contact details</h2>
      <p className="mt-1 text-sm text-ink-500">We&apos;ll send your booking reference and QR code right after confirmation.</p>
      {!props.signedIn && (
        <div className="mt-4 rounded-2xl border border-aqua-500/30 bg-aqua-400/10 p-4 text-sm text-ink-800">
          You&apos;ll be asked to{" "}
          <Link href={`/login?next=${encodeURIComponent(`/book/${props.shopSlug}`)}`} className="font-semibold text-aqua-700 underline">
            sign in
          </Link>{" "}
          or create a free account when confirming your booking.
        </div>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Full name" required><Input value={props.customerName} onChange={(e) => props.onChangeName(e.target.value)} placeholder="Your name" /></Field>
        <Field label="Phone number" required><Input value={props.customerPhone} onChange={(e) => props.onChangePhone(e.target.value)} placeholder="0771234567" /></Field>
      </div>
      <div className="mt-4">
        <Field label="Special notes for the shop (optional)">
          <Textarea value={props.notes} onChange={(e) => props.onChangeNotes(e.target.value)} placeholder="e.g. Focus on child-seat area, mud on rear arches…" />
        </Field>
      </div>
    </div>
  );
}

export function StepPayment(props: {
  couponInput: string;
  loyaltyPoints: number;
  maxPointsRedeem: number;
  useLoyaltyPoints: boolean;
  paymentMethod: "PAY_AT_SHOP" | "CARD" | "BANK_TRANSFER";
  card: { number: string; expiry: string; cvc: string; holder: string };
  onCouponInput: (v: string) => void;
  onApplyCoupon: () => void;
  onToggleLoyalty: (v: boolean) => void;
  onPaymentMethod: (m: "PAY_AT_SHOP" | "CARD" | "BANK_TRANSFER") => void;
  onCardChange: (c: { number: string; expiry: string; cvc: string; holder: string }) => void;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink-900">Review &amp; choose payment</h2>
      <p className="mt-1 text-sm text-ink-500">Apply a promo code, choose how you&apos;d like to pay, and confirm.</p>

      <div className="mt-6 space-y-4 rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input value={props.couponInput} onChange={(e) => props.onCouponInput(e.target.value.toUpperCase())} placeholder="Promo code (e.g. WELCOME10)" className="pl-9" />
          </div>
          <Button variant="outline" onClick={props.onApplyCoupon}>Apply</Button>
        </div>
        {props.loyaltyPoints > 0 && (
          <Checkbox
            checked={props.useLoyaltyPoints}
            onChange={props.onToggleLoyalty}
            label={`Redeem up to ${props.maxPointsRedeem} loyalty points (save ${formatLkr(props.maxPointsRedeem)})`}
          />
        )}
      </div>

      <div className="mt-6 space-y-2.5">
        <p className="text-sm font-semibold text-ink-900">Payment method</p>
        {[
          { id: "PAY_AT_SHOP", title: "Pay at the shop", desc: "Cash, card or QR when you arrive" },
          { id: "CARD", title: "Pay online by card", desc: "Instant confirmed booking (demo payment)" },
          { id: "BANK_TRANSFER", title: "Bank transfer", desc: "Complete transfer prior to appointment" },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => props.onPaymentMethod(m.id as "PAY_AT_SHOP" | "CARD" | "BANK_TRANSFER")}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between rounded-2xl border p-4 text-left transition",
              props.paymentMethod === m.id ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 hover:bg-ink-50"
            )}
          >
            <div>
              <p className="text-sm font-semibold">{m.title}</p>
              <p className={cn("text-xs", props.paymentMethod === m.id ? "text-ink-300" : "text-ink-400")}>{m.desc}</p>
            </div>
            <CreditCard className="h-5 w-5 opacity-70" />
          </button>
        ))}
      </div>

      {props.paymentMethod === "CARD" && (
        <div className="mt-4 grid gap-3 rounded-2xl border border-ink-200 p-4 sm:grid-cols-2">
          <Field label="Cardholder name" className="sm:col-span-2"><Input value={props.card.holder} onChange={(e) => props.onCardChange({ ...props.card, holder: e.target.value })} /></Field>
          <Field label="Card number (16 digits)" className="sm:col-span-2"><Input value={props.card.number} onChange={(e) => props.onCardChange({ ...props.card, number: e.target.value })} placeholder="4242 4242 4242 4242" /></Field>
          <Field label="Expiry (MM/YY)"><Input value={props.card.expiry} onChange={(e) => props.onCardChange({ ...props.card, expiry: e.target.value })} placeholder="12/28" /></Field>
          <Field label="CVC"><Input value={props.card.cvc} onChange={(e) => props.onCardChange({ ...props.card, cvc: e.target.value })} placeholder="123" /></Field>
        </div>
      )}
    </div>
  );
}
