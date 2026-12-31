import { LiveQueueManager } from "@/components/dashboard/live-queue-manager";
import { todayLocal } from "@/lib/availability";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminQueuePage() {
  const today = todayLocal();
  const [shops, tickets] = await Promise.all([
    prisma.shop.findMany({
      where: { status: "APPROVED" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.queueTicket.findMany({
      where: { date: today },
      include: { shop: { select: { name: true } } },
      orderBy: [{ createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">
          Live queue control
        </h2>
        <p className="text-xs text-ink-400">
          Add walk-in tickets, start washes, and monitor live queues across all approved shops for {today}.
        </p>
      </div>

      <LiveQueueManager
        shops={shops}
        tickets={tickets.map((t) => ({
          id: t.id,
          shopId: t.shopId,
          shopName: t.shop.name,
          ticketNumber: t.ticketNumber,
          customerName: t.customerName,
          customerPhone: t.customerPhone,
          vehicleSummary: t.vehicleSummary,
          serviceName: t.serviceName,
          source: t.source,
          status: t.status,
        }))}
        title="All shops live queue"
      />
    </div>
  );
}
