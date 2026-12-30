import { BarChart, StatCard } from "@/components/dashboard/charts";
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
  const [shop, bookings] = await Promise.all([
    prisma.shop.findUnique({ where: { id: shopId } }),
    prisma.booking.findMany({
      where: { shopId },
      include: { customer: { select: { name: true } }, services: true },
      orderBy: { appointmentDate: "desc" },
    }),
  ]);
  if (!shop) return null;

  const todaysBookings = bookings.filter((b) => b.appointmentDate === today);
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const cancelled = bookings.filter((b) => b.status === "CANCELLED");
  const upcoming = bookings.filter((b) => b.appointmentDate >= today && ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status));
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

  return (
    <div className="space-y-6">
      {shop.status !== "APPROVED" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Shop status: <strong>{shop.status}</strong>. {shop.status === "PENDING" ? "Your shop will appear publicly once approved by an administrator." : shop.rejectionReason}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total bookings" value={bookings.length} sub={`${todaysBookings.length} today · ${upcoming.length} upcoming`} icon="CalendarCheck" tone="blue" />
        <StatCard label="Net shop earnings" value={formatLkr(net)} sub={`Gross ${formatLkr(gross)}`} icon="Wallet" tone="green" />
        <StatCard label="Platform commission" value={formatLkr(commission)} sub={`Completed: ${completed.length} · Cancelled: ${cancelled.length}`} icon="Percent" tone="amber" />
        <StatCard label="Average rating" value={shop.ratingAvg ? `${shop.ratingAvg.toFixed(1)} ★` : "New"} sub={`${shop.reviewCount} reviews`} icon="Star" tone="aqua" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Net earnings (last 6 months)" description="After platform commission in LKR" />
          <CardBody>
            <BarChart data={chartData} valuePrefix="LKR " />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Upcoming & today" />
          <div className="divide-y divide-ink-100">
            {upcoming.slice(0, 6).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{b.customer.name}</p>
                  <p className="text-xs text-ink-400">{b.appointmentDate} · {b.startTime} · {b.services[0]?.serviceName}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
