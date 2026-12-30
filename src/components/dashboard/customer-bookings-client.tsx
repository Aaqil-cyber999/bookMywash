"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, QrCode, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, StatusBadge } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal, Tabs } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";
import { cn, formatLkr } from "@/lib/utils";

export interface CustomerBookingItem {
  id: string;
  bookingRef: string;
  shopName: string;
  shopCity: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  paymentStatus: string;
  totalLkr: number;
  vehicleSummary: string;
  services: string[];
  hasReview: boolean;
}

export function CustomerBookingsClient({ bookings }: { bookings: CustomerBookingItem[] }) {
  const { call, loading } = useApi();
  const [tab, setTab] = useState<"ALL" | "UPCOMING" | "COMPLETED" | "CANCELLED">("ALL");
  const [cancelTarget, setCancelTarget] = useState<CustomerBookingItem | null>(null);
  const [reviewTarget, setReviewTarget] = useState<CustomerBookingItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reschedTarget, setReschedTarget] = useState<CustomerBookingItem | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("10:00");

  const filtered = bookings.filter((b) => {
    if (tab === "UPCOMING") return ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status);
    if (tab === "COMPLETED") return b.status === "COMPLETED";
    if (tab === "CANCELLED") return ["CANCELLED", "NO_SHOW"].includes(b.status);
    return true;
  });

  async function doCancel() {
    if (!cancelTarget) return;
    const r = await call(`/api/bookings/${cancelTarget.id}`, {
      method: "PATCH",
      body: { action: "CANCEL", reason: "Cancelled by customer" },
      success: "Booking cancelled",
    });
    if (r.ok) setCancelTarget(null);
  }

  async function doReschedule() {
    if (!reschedTarget || !newDate) return;
    const r = await call(`/api/bookings/${reschedTarget.id}`, {
      method: "PATCH",
      body: { action: "RESCHEDULE", date: newDate, startTime: newTime },
      success: "Booking rescheduled",
    });
    if (r.ok) setReschedTarget(null);
  }

  async function doReview() {
    if (!reviewTarget) return;
    const r = await call("/api/reviews", {
      method: "POST",
      body: { bookingId: reviewTarget.id, rating, comment },
      success: "Thank you for your review!",
    });
    if (r.ok) {
      setReviewTarget(null);
      setComment("");
      setRating(5);
    }
  }

  return (
    <div className="space-y-5">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "ALL", label: "All bookings", count: bookings.length },
          { value: "UPCOMING", label: "Upcoming", count: bookings.filter((b) => ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status)).length },
          { value: "COMPLETED", label: "Completed", count: bookings.filter((b) => b.status === "COMPLETED").length },
          { value: "CANCELLED", label: "Cancelled", count: bookings.filter((b) => ["CANCELLED", "NO_SHOW"].includes(b.status)).length },
        ]}
      />

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="No bookings here yet"
            description="Browse Sri Lanka's best car washes to reserve your next slot."
            action={<Link href="/explore" className="rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white">Explore shops</Link>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const canModify = ["PENDING", "CONFIRMED"].includes(b.status);
            return (
              <Card key={b.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-ink-900">{b.shopName}</h3>
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <p className="mt-1 text-sm text-ink-500">
                      {b.appointmentDate} · {b.startTime} – {b.endTime} · {b.shopCity} · <span className="font-mono text-xs">{b.bookingRef}</span>
                    </p>
                    <p className="mt-1 text-xs text-ink-400">{b.vehicleSummary} · {b.services.join(", ")}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-2 font-display text-lg font-bold text-ink-900">{formatLkr(b.totalLkr)}</span>
                    <Link href={`/bookings/${b.bookingRef}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-ink-200 px-3 text-xs font-semibold text-ink-700 hover:bg-ink-50">
                      <QrCode className="h-3.5 w-3.5" /> QR
                    </Link>
                    {canModify && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => { setReschedTarget(b); setNewDate(b.appointmentDate); setNewTime(b.startTime); }}>
                          Reschedule
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setCancelTarget(b)}>Cancel</Button>
                      </>
                    )}
                    {b.status === "COMPLETED" && !b.hasReview && (
                      <Button size="sm" variant="accent" onClick={() => setReviewTarget(b)}>
                        <Star className="h-3.5 w-3.5" /> Review
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={doCancel}
        loading={loading}
        title="Cancel this booking?"
        description={`Cancel ${cancelTarget?.bookingRef} at ${cancelTarget?.shopName}? Card payments are refunded automatically.`}
        confirmLabel="Yes, cancel"
      />

      <Modal
        open={!!reschedTarget}
        onClose={() => setReschedTarget(null)}
        title="Reschedule appointment"
        footer={
          <>
            <Button variant="outline" onClick={() => setReschedTarget(null)}>Close</Button>
            <Button onClick={doReschedule} loading={loading}>Save new slot</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="New date" required>
            <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          </Field>
          <Field label="New start time" required>
            <Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!reviewTarget}
        onClose={() => setReviewTarget(null)}
        title={`Review ${reviewTarget?.shopName}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setReviewTarget(null)}>Cancel</Button>
            <Button variant="accent" onClick={doReview} loading={loading}>Submit review</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-ink-700">Your rating</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} type="button" onClick={() => setRating(i)} className="cursor-pointer p-1">
                  <Star className={cn("h-7 w-7", i <= rating ? "fill-amber-400 text-amber-400" : "text-ink-200")} />
                </button>
              ))}
            </div>
          </div>
          <Field label="Your experience" required>
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the wash quality, wait time and staff?" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
