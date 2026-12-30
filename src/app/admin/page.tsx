import Link from "next/link";
import { BarChart, StatCard } from "@/components/dashboard/charts";
import { Card, CardBody, CardHeader, StatusBadge } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [customers, totalShops, pendingShops, activeShops, totalBookings, completedAgg, cancelledCount, recentBookings, pendingList] =
    await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.shop.count(),
      prisma.shop.count({ where: { status: "PENDING" } }),
      prisma.shop.count({ where: { status: "APPROVED" } }),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { status: "COMPLETED" },
        _sum: { totalLkr: true, commissionLkr: true, shopEarningsLkr: true },
        _count: { id: true },
      }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
      prisma.booking.findMany({
        include: { shop: { select: { name: true } }, customer: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.shop.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  // 6-month platform revenue chart
  const monthBuckets: Record<string, { rev: number; cnt: number }> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthBuckets[key] = { rev: 0, cnt: 0 };
  }
  const allCompleted = await prisma.booking.findMany({
    where: { status: "COMPLETED" },
    select: { appointmentDate: true, totalLkr: true },
  });
  for (const b of allCompleted) {
    const key = b.appointmentDate.slice(0, 7);
    if (key in monthBuckets) {
      monthBuckets[key].rev += b.totalLkr;
      monthBuckets[key].cnt += 1;
    }
  }
  const revData = Object.entries(monthBuckets).map(([k, v]) => ({
    label: new Date(`${k}-01`).toLocaleString("en-US", { month: "short" }),
    value: v.rev,
  }));
  const cntData = Object.entries(monthBuckets).map(([k, v]) => ({
    label: new Date(`${k}-01`).toLocaleString("en-US", { month: "short" }),
    value: v.cnt,
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Platform GMV" value={formatLkr(completedAgg._sum.totalLkr ?? 0)} sub={`Shop earnings: ${formatLkr(completedAgg._sum.shopEarningsLkr ?? 0)}`} icon="TrendingUp" tone="blue" />
        <StatCard label="Commission revenue" value={formatLkr(completedAgg._sum.commissionLkr ?? 0)} sub="Platform earnings" icon="Percent" tone="aqua" />
        <StatCard label="Registered shops" value={totalShops} sub={`${activeShops} active · ${pendingShops} pending`} icon="Store" tone="amber" />
        <StatCard label="Customers / Bookings" value={`${customers} / ${totalBookings}`} sub={`${completedAgg._count.id} completed · ${cancelledCount} cancelled`} icon="Users" tone="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Monthly platform revenue (LKR)" />
          <CardBody><BarChart data={revData} valuePrefix="LKR " /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Monthly completed bookings" />
          <CardBody><BarChart data={cntData} color="bg-electric-500" /></CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader
            title="Pending shop approvals"
            action={<Link href="/admin/shops" className="text-xs font-semibold text-electric-500 hover:underline">Manage all</Link>}
          />
          <div className="divide-y divide-ink-100">
            {pendingList.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">No pending applications right now.</p>
            ) : (
              pendingList.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{s.name}</p>
                    <p className="text-xs text-ink-400">{s.city} · {s.email}</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent platform bookings" />
          <div className="divide-y divide-ink-100">
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{b.shop.name} · <span className="font-mono text-xs text-ink-400">{b.bookingRef}</span></p>
                  <p className="text-xs text-ink-400">{b.customer.name} · {b.appointmentDate}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink-900">{formatLkr(b.totalLkr)}</span>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
