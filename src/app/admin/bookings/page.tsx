import { Card, StatusBadge } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: { shop: { select: { name: true } }, customer: { select: { name: true } } },
    orderBy: { appointmentDate: "desc" },
    take: 150,
  });
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
            <tr>
              <th className="px-4 py-3">Ref</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Shop</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Commission</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold">{b.bookingRef}</td>
                <td className="px-4 py-3">{b.customer.name}</td>
                <td className="px-4 py-3">{b.shop.name}</td>
                <td className="px-4 py-3 text-xs text-ink-500">{b.appointmentDate} {b.startTime}</td>
                <td className="px-4 py-3 font-semibold">{formatLkr(b.totalLkr)}</td>
                <td className="px-4 py-3 text-aqua-700">{formatLkr(b.commissionLkr)} ({b.commissionRate}%)</td>
                <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
