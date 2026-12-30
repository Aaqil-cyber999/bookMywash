import Link from "next/link";
import { CalendarDays, MapPin, Tag } from "lucide-react";
import { StatCard } from "@/components/dashboard/charts";
import { Card, CardBody, CardHeader, StatusBadge } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AccountOverviewPage() {
  const user = (await getCurrentUser())!;
  const [bookings, favCount, vehicleCount, coupons] = await Promise.all([
    prisma.booking.findMany({
      where: { customerId: user.id },
      include: { shop: { select: { name: true, city: true, slug: true } }, services: true },
      orderBy: { appointmentDate: "desc" },
      take: 20,
    }),
    prisma.favourite.count({ where: { userId: user.id } }),
    prisma.vehicle.count({ where: { userId: user.id } }),
    prisma.coupon.findMany({ where: { isActive: true, expiresAt: { gt: new Date() } }, take: 3 }),
  ]);

  const upcoming = bookings
    .filter((b) => ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status))
    .sort((a, b) => a.appointmentDate.localeCompare(b.appointmentDate))[0];
  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink-900">Welcome back, {user.name.split(" ")[0]} 👋</h2>
          <p className="text-sm text-ink-500">Referral code: <strong className="text-ink-900">{user.referralCode}</strong> (share to earn +250 points)</p>
        </div>
        <Link href="/explore" className={buttonVariants({ variant: "accent" })}>Book a wash</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total bookings" value={bookings.length} icon="CalendarCheck" tone="blue" />
        <StatCard label="Completed washes" value={completedCount} icon="CheckCircle2" tone="green" />
        <StatCard label="Loyalty points" value={user.loyaltyPoints} sub={`Worth ${formatLkr(user.loyaltyPoints)}`} icon="Sparkles" tone="aqua" />
        <StatCard label="Saved shops / vehicles" value={`${favCount} / ${vehicleCount}`} icon="Heart" tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {upcoming && (
            <Card className="overflow-hidden border-aqua-500/30 bg-ink-radial text-white">
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-aqua-300">Next appointment</p>
                <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-bold">{upcoming.shop.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-200">
                      <CalendarDays className="h-4 w-4 text-aqua-400" /> {upcoming.appointmentDate} · {upcoming.startTime}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-300">
                      <MapPin className="h-3.5 w-3.5" /> {upcoming.shop.city} · Ref {upcoming.bookingRef}
                    </p>
                  </div>
                  <Link href={`/bookings/${upcoming.bookingRef}`} className={buttonVariants({ variant: "accent", size: "sm" })}>
                    View QR
                  </Link>
                </div>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Recent activity"
              action={<Link href="/account/bookings" className="text-xs font-semibold text-electric-500 hover:underline">View all</Link>}
            />
            <div className="divide-y divide-ink-100">
              {bookings.slice(0, 6).map((b) => (
                <Link key={b.id} href={`/bookings/${b.bookingRef}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-ink-50/70">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink-900">{b.shop.name}</p>
                    <p className="text-xs text-ink-400">{b.appointmentDate} · {b.startTime} · {b.bookingRef}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-semibold text-ink-900">{formatLkr(b.totalLkr)}</span>
                    <StatusBadge status={b.status} />
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader title="Available offers" description="Use these codes at checkout" />
          <CardBody className="space-y-3">
            {coupons.map((c) => (
              <div key={c.id} className="rounded-xl border border-dashed border-aqua-500/50 bg-aqua-400/5 p-4">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-aqua-600" />
                  <span className="font-mono text-sm font-bold text-ink-900">{c.code}</span>
                </div>
                <p className="mt-1 text-xs text-ink-600">{c.description}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
