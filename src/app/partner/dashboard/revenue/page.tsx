import { StatCard } from "@/components/dashboard/charts";
import { Card, CardHeader, StatusBadge } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PartnerRevenuePage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) return null;

  const [completed, pendingPay, refunds, payouts] = await Promise.all([
    prisma.booking.aggregate({
      where: { shopId, status: "COMPLETED" },
      _sum: { totalLkr: true, commissionLkr: true, shopEarningsLkr: true },
    }),
    prisma.booking.aggregate({
      where: { shopId, paymentStatus: "PENDING", status: { in: ["PENDING", "CONFIRMED"] } },
      _sum: { totalLkr: true },
    }),
    prisma.refund.aggregate({ where: { booking: { shopId } }, _sum: { amountLkr: true } }),
    prisma.payout.findMany({ where: { shopId }, orderBy: { periodStart: "desc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross booking revenue" value={formatLkr(completed._sum.totalLkr ?? 0)} icon="TrendingUp" tone="blue" />
        <StatCard label="Platform commission" value={formatLkr(completed._sum.commissionLkr ?? 0)} icon="Percent" tone="amber" />
        <StatCard label="Net shop earnings" value={formatLkr(completed._sum.shopEarningsLkr ?? 0)} icon="Wallet" tone="green" />
        <StatCard label="Pending / Refunds" value={formatLkr(pendingPay._sum.totalLkr ?? 0)} sub={`Refunds: ${formatLkr(refunds._sum.amountLkr ?? 0)}`} icon="RotateCcw" tone="aqua" />
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Payout history" description="Monthly settlements transferred to your business bank account" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-ink-900">{p.periodStart} → {p.periodEnd}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">{p.reference ?? "—"}</td>
                  <td className="px-4 py-3 font-semibold text-ink-900">{formatLkr(p.amountLkr)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
