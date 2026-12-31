import Link from "next/link";
import {
  ArrowRight,
  Wallet,
} from "lucide-react";
import { BarChart, StatCard } from "@/components/dashboard/charts";
import { LiveQueueManager } from "@/components/dashboard/live-queue-manager";
import { Card, CardBody, CardHeader, StatusBadge } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { todayLocal } from "@/lib/availability";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PartnerOverviewPage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) {
    return <Card className="p-8 text-center text-sm text-ink-500">No shop linked to this account yet.</Card>;
  }

  const today = todayLocal();
  const [shop, bookings, queueTickets] = await Promise.all([
    prisma.shop.findUnique({ where: { id: shopId } }),
    prisma.booking.findMany({
      where: { shopId },
      include: { customer: { select: { name: true } }, services: true },
      orderBy: { appointmentDate: "desc" },
    }),
    prisma.queueTicket.findMany({
      where: { shopId, date: today },
      orderBy: { seqNumber: "asc" },
    }),
  ]);
  if (!shop) return null;

  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const cancelled = bookings.filter((b) => b.status === "CANCELLED");
  const upcoming = bookings.filter(
    (b) => b.appointmentDate >= today && ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status)
  );
  const gross = completed.reduce((s, b) => s + b.totalLkr, 0);
  const commission = completed.reduce((s, b) => s + b.commissionLkr, 0);
  const net = completed.reduce((s, b) => s + b.shopEarningsLkr, 0);

  // Last 6 months revenue chart
  const monthBuckets: Record<string, number> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthBuckets[key] = 0;
  }
  for (const b of completed) {
    const key = b.appointmentDate.slice(0, 7);
    if (key in monthBuckets) monthBuckets[key] += b.shopEarningsLkr;
  }
  const chartData = Object.entries(monthBuckets).map(([k, v]) => ({
    label: new Date(`${k}-01`).toLocaleString("en-US", { month: "short" }),
    value: v,
  }));

  const quickActions = [
    { href: "/partner/dashboard/revenue", label: "Payouts", sub: formatLkr(net), icon: Wallet },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {shop.status !== "APPROVED" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          Shop status: <strong>{shop.status}</strong>.{" "}
          {shop.status === "PENDING"
            ? "Your shop will appear publicly once approved by an administrator."
            : shop.rejectionReason}
        </div>
      )}

      {/* Quick actions grid */}
      <div className="grid grid-cols-1 gap-3">
        {quickActions.map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.href}
              href={a.href}
              className="group flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 shadow-card transition hover:-translate-y-0.5 hover:border-aqua-400/60 dark:border-white/10 dark:bg-[#0d1424]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aqua-400/15 text-aqua-700 transition group-hover:bg-aqua-400 group-hover:text-ink-950 dark:text-aqua-300">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{a.label}</p>
                <p className="truncate text-[11px] text-ink-400">{a.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Compact 2x2 KPI grid on mobile, 4-col on desktop */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Bookings"
          value={bookings.length}
          sub={`${upcoming.length} upcoming`}
          icon="CalendarCheck"
          tone="blue"
        />
        <StatCard
          label="Net earnings"
          value={formatLkr(net)}
          sub={`Gross ${formatLkr(gross)}`}
          icon="Wallet"
          tone="green"
        />
        <StatCard
          label="Commission"
          value={formatLkr(commission)}
          sub={`${completed.length} done · ${cancelled.length} cancelled`}
          icon="Percent"
          tone="amber"
        />
        <StatCard
          label="Rating"
          value={shop.ratingAvg ? `${shop.ratingAvg.toFixed(1)} ★` : "New"}
          sub={`${shop.reviewCount} reviews`}
          icon="Star"
          tone="aqua"
        />
      </div>

      {/* Live Queue Manager */}
      <LiveQueueManager
        tickets={queueTickets.map((t) => ({
          id: t.id,
          shopId: t.shopId,
          ticketNumber: t.ticketNumber,
          customerName: t.customerName,
          customerPhone: t.customerPhone,
          vehicleSummary: t.vehicleSummary,
          serviceName: t.serviceName,
          source: t.source,
          status: t.status,
        }))}
        defaultShopId={shop.id}
        title="Live queue"
      />

      {/* Main split: Upcoming first on mobile for quick action */}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card className="overflow-hidden dark:border-white/10 dark:bg-[#0d1424]">
          <CardHeader
            title="Upcoming & today"
            action={
              <Link
                href="/partner/dashboard/appointments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-700 hover:underline dark:text-aqua-300"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="divide-y divide-ink-100 dark:divide-white/10">
            {upcoming.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-ink-400">
                No upcoming bookings right now.
              </p>
            ) : (
              upcoming.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-ink-50 text-center dark:bg-white/5">
                      <span className="text-[11px] font-bold text-ink-900 dark:text-white">{b.startTime}</span>
                      <span className="text-[9px] font-medium text-ink-400">{b.appointmentDate.slice(5)}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                        {b.customer.name}
                      </p>
                      <p className="truncate text-xs text-ink-400">
                        {b.services[0]?.serviceName ?? "Wash service"}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="dark:border-white/10 dark:bg-[#0d1424]">
          <CardHeader title="Net earnings (6 months)" description="After platform commission in LKR" />
          <CardBody>
            <BarChart data={chartData} valuePrefix="LKR " />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
