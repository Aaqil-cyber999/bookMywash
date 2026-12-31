"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/overlay";
import { cn, formatLkr } from "@/lib/utils";
import type { SlotInfo } from "@/lib/availability";
import { BookingSummary } from "./booking-summary";
import {
  StepDetails,
  StepPayment,
  StepService,
  StepSlot,
  StepVehicle,
  type BookingServiceItem,
  type SavedVehicle,
} from "./steps";

const STEPS = ["Vehicle", "Service", "Date & Slot", "Details", "Review & Pay"];

export function BookingWizard({
  shop,
  services,
  user,
  vehicles,
  initial,
}: {
  shop: { id: string; slug: string; name: string; city: string; address: string; coverImageUrl: string };
  services: BookingServiceItem[];
  user: { id: string; name: string; email: string; phone: string | null; loyaltyPoints: number } | null;
  vehicles: SavedVehicle[];
  initial: { serviceId?: string; vehicle?: string; date?: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [vehicleType, setVehicleType] = useState(initial.vehicle || "CAR");
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [saveVehicle, setSaveVehicle] = useState(true);
  const [serviceId, setServiceId] = useState(initial.serviceId || "");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [date, setDate] = useState(initial.date || new Date(Date.now() + 864e5).toISOString().slice(0, 10));
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [closed, setClosed] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [customerName, setCustomerName] = useState(user?.name ?? "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? "");
  const [notes, setNotes] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discountLkr: number } | null>(null);
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"PAY_AT_SHOP" | "CARD" | "BANK_TRANSFER">("PAY_AT_SHOP");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", holder: user?.name ?? "" });
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedAddons = (selectedService?.addons ?? []).filter((a) => addonIds.includes(a.id));
  const subtotal = (selectedService?.priceLkr ?? 0) + selectedAddons.reduce((s, a) => s + a.priceLkr, 0);
  const totalDuration = selectedService
    ? selectedService.durationMinutes + selectedAddons.reduce((s, a) => s + a.durationMinutes, 0)
    : 0;
  const maxPointsRedeem = Math.min(user?.loyaltyPoints ?? 0, Math.floor(subtotal * 0.2));
  const pointsDiscount = useLoyaltyPoints ? Math.min(maxPointsRedeem, Math.max(0, subtotal - (coupon?.discountLkr ?? 0))) : 0;
  const total = Math.max(0, subtotal - (coupon?.discountLkr ?? 0) - pointsDiscount);

  useEffect(() => {
    let active = true;
    setSlotsLoading(true);
    fetch(`/api/availability?shopId=${shop.id}&date=${date}&duration=${totalDuration}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setClosed(Boolean(d.closed));
        setSlots(d.slots ?? []);
        setStartTime((prev) => (d.slots?.some((s: SlotInfo) => s.time === prev && s.available) ? prev : ""));
      })
      .finally(() => active && setSlotsLoading(false));
    return () => { active = false; };
  }, [shop.id, date, totalDuration]);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim().toUpperCase(), subtotalLkr: subtotal }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return toast({ title: "Coupon invalid", description: d.error, tone: "error" });
    setCoupon({ code: d.code, discountLkr: d.discountLkr });
    toast({ title: `Coupon ${d.code} applied!`, description: `Saved ${formatLkr(d.discountLkr)}` });
  }

  async function confirmBooking() {
    if (!user) {
      toast({ title: "Please sign in to confirm", tone: "info" });
      router.push(`/login?next=${encodeURIComponent(`/book/${shop.slug}?service=${serviceId}&vehicle=${vehicleType}&date=${date}`)}`);
      return;
    }
    if (!selectedService) return toast({ title: "Please select a service first", tone: "error" });
    setSubmitting(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shopId: shop.id, serviceId: selectedService.id, addonIds, vehicleType, vehicleId,
        vehicleMake, vehicleModel, plateNumber, saveVehicle, date, startTime, customerName,
        customerPhone, notes, couponCode: coupon?.code ?? "", useLoyaltyPoints, paymentMethod,
        ...(paymentMethod === "CARD" ? { card: { ...card, number: card.number.replace(/\s+/g, "") } } : {}),
      }),
    });
    const d = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) return toast({ title: "Booking failed", description: d.error, tone: "error" });
    toast({ title: "Booking confirmed!", description: `Reference ${d.booking.bookingRef}` });
    router.push(`/bookings/${d.booking.bookingRef}`);
  }

  function validateStep(): string | null {
    if (step === 1) {
      if (!vehicleModel.trim()) return "Please enter your vehicle model to continue.";
      if (plateNumber.trim().length < 3) return "Please enter your plate number (at least 3 characters).";
    }
    if (step === 2 && !selectedService) return "Please select a wash service to continue.";
    if (step === 3 && (!date || !startTime)) return "Please pick a date and an available time slot.";
    if (step === 4) {
      if (!customerName.trim()) return "Please enter your full name.";
      if (!customerPhone.trim()) return "Please enter your phone number.";
    }
    return null;
  }

  function handleNext() {
    const err = validateStep();
    if (err) {
      setStepError(err);
      toast({ title: "Almost there", description: err, tone: "error" });
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setStepError(null);
    setStep((s) => s + 1);
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="container-page py-8">
      <Link href={`/shops/${shop.slug}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeft className="h-4 w-4" /> Back to {shop.name}
      </Link>

      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((label, idx) => {
          const n = idx + 1;
          return (
            <button
              key={label}
              onClick={() => n < step && setStep(n)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition",
                n === step ? "border-ink-900 bg-ink-900 text-white" : n < step ? "cursor-pointer border-aqua-500 bg-aqua-400/15 text-aqua-700" : "border-ink-200 bg-white text-ink-400"
              )}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px]">{n < step ? "✓" : n}</span>
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div ref={cardRef} className="scroll-mt-24 overflow-hidden rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          {stepError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {stepError}
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 1 && (
                <StepVehicle
                  vehicles={vehicles} vehicleId={vehicleId} vehicleType={vehicleType}
                  vehicleMake={vehicleMake} vehicleModel={vehicleModel} plateNumber={plateNumber}
                  saveVehicle={saveVehicle} canSave={!!user}
                  onSelectSaved={(v) => { setVehicleId(v.id); setVehicleType(v.type); setVehicleMake(v.make); setVehicleModel(v.model); setPlateNumber(v.plateNumber); }}
                  onChangeType={(t) => { setVehicleType(t); setVehicleId(null); }}
                  onChangeMake={(v) => { setVehicleMake(v); setVehicleId(null); }}
                  onChangeModel={(v) => { setVehicleModel(v); setVehicleId(null); }}
                  onChangePlate={(v) => { setPlateNumber(v); setVehicleId(null); }}
                  onChangeSave={setSaveVehicle}
                />
              )}
              {step === 2 && (
                <StepService
                  services={services} serviceId={serviceId} addonIds={addonIds}
                  onSelectService={(id) => { setServiceId(id); setAddonIds([]); }}
                  onToggleAddon={(id) => setAddonIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}
                />
              )}
              {step === 3 && (
                <StepSlot
                  date={date} startTime={startTime} totalDuration={totalDuration}
                  slots={slots} closed={closed} loading={slotsLoading}
                  onChangeDate={setDate} onSelectTime={setStartTime}
                />
              )}
              {step === 4 && (
                <StepDetails
                  shopSlug={shop.slug} signedIn={!!user}
                  customerName={customerName} customerPhone={customerPhone} notes={notes}
                  onChangeName={setCustomerName} onChangePhone={setCustomerPhone} onChangeNotes={setNotes}
                />
              )}
              {step === 5 && (
                <StepPayment
                  couponInput={couponInput} loyaltyPoints={user?.loyaltyPoints ?? 0}
                  maxPointsRedeem={maxPointsRedeem} useLoyaltyPoints={useLoyaltyPoints}
                  paymentMethod={paymentMethod} card={card}
                  onCouponInput={setCouponInput} onApplyCoupon={applyCoupon}
                  onToggleLoyalty={setUseLoyaltyPoints} onPaymentMethod={setPaymentMethod}
                  onCardChange={setCard}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between border-t border-ink-100 pt-6">
            <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < 5 ? (
              <Button onClick={handleNext}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="accent" size="lg" loading={submitting} onClick={confirmBooking}>
                <CheckCircle2 className="h-4 w-4" /> Confirm · {formatLkr(total)}
              </Button>
            )}
          </div>
        </div>

        <BookingSummary
          shop={shop}
          vehicleLabel={vehicleModel ? vehicleModel : vehicleType}
          date={date} startTime={startTime} totalDuration={totalDuration}
          service={selectedService} addons={selectedAddons} coupon={coupon}
          pointsDiscount={pointsDiscount} total={total}
        />
      </div>
    </div>
  );
}
