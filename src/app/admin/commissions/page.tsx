import { AdminCommissionsClient } from "@/components/dashboard/admin-commissions-client";
import { getGlobalCommissionRate } from "@/lib/platform";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCommissionsPage() {
  const [globalRate, history, payouts] = await Promise.all([
    getGlobalCommissionRate(),
    prisma.commissionRecord.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.payout.findMany({ include: { shop: { select: { name: true } } }, orderBy: { periodStart: "desc" }, take: 40 }),
  ]);
  return (
    <AdminCommissionsClient
      globalRate={globalRate}
      history={history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))}
      payouts={payouts.map((p) => ({
        id: p.id,
        shopName: p.shop.name,
        amountLkr: p.amountLkr,
        periodStart: p.periodStart,
        periodEnd: p.periodEnd,
        status: p.status,
      }))}
    />
  );
}
