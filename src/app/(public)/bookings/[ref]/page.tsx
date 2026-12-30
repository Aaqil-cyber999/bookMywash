import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Car, CheckCircle2, MapPin, Navigation } from "lucide-react";
import { BookingQr } from "@/components/booking/booking-qr";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookingConfirmationPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const user = await getCurrentUser();
  const booking = await prisma.booking.findUnique({
    where: { bookingRef: ref },
    include: { shop: true, services: true },
  });
  if (!booking) notFound();

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-lift">
        <div className="bg-ink-radial px-8 py-10 text-center text-white">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-aqua-300">Booking confirmed</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{booking.bookingRef}</h1>
          <p className="mt-1 text-sm text-ink-300">Show this QR code when you arrive at {booking.shop.name}.</p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 border-b border-ink-100 pb-6 sm:flex-row">
            <BookingQr value={booking.qrData} />
            <div className="flex-1 space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Shop</p>
                <p className="font-semibold text-ink-900">{booking.shop.name}</p>
                <p className="flex items-center gap-1 text-xs text-ink-500"><MapPin className="h-3.5 w-3.5" /> {booking.shop.address}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Date &amp; time</p>
                <p className="flex items-center gap-1.5 font-semibold text-ink-900">
                  <CalendarDays className="h-4 w-4 text-aqua-600" /> {booking.appointmentDate} · {booking.startTime} – {booking.endTime}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-ink-400">Vehicle</p>
                <p className="flex items-center gap-1.5 font-medium text-ink-900">
                  <Car className="h-4 w-4 text-aqua-600" /> {booking.vehicleSummary}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-b border-ink-100 py-5 text-sm">
            {booking.services.map((s) => (
              <div key={s.id} className="flex justify-between">
                <span className="text-ink-600">{s.isAddon ? `+ ${s.serviceName}` : s.serviceName}</span>
                <span className="font-medium text-ink-900">{formatLkr(s.priceLkr)}</span>
              </div>
            ))}
            {booking.discountLkr > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>-{formatLkr(booking.discountLkr)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2">
              <span className="font-bold text-ink-900">Total</span>
              <span className="font-display text-2xl font-bold text-ink-900">{formatLkr(booking.totalLkr)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-5 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-ink-400">Status:</span>
              <StatusBadge status={booking.status} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-ink-400">Payment:</span>
              <StatusBadge status={booking.paymentStatus} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${booking.shop.latitude},${booking.shop.longitude}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <Navigation className="h-4 w-4" /> Get directions
            </a>
            <Link href={user?.role === "CUSTOMER" ? "/account/bookings" : "/explore"} className={buttonVariants({ variant: "primary" })}>
              {user?.role === "CUSTOMER" ? "View my bookings" : "Explore more shops"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
