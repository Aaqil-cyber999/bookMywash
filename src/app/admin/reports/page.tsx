import { ExportCsvButton } from "@/components/dashboard/export-csv";
import { Card, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatLkr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const shops = await prisma.shop.findMany({
    where: { status: "APPROVED" },
    include: {
      bookings: { where: { status: "COMPLETED" }, select: { totalLkr: true, commissionLkr: true, shopEarningsLkr: true } },
    },
  });
  const rows = shops
    .map((s) => ({
      shop: s.name,
      city: s.city,
      bookings: s.bookings.length,
      gross: s.bookings.reduce((a, b) => a + b.totalLkr, 0),
      commission: s.bookings.reduce((a, b) => a + b.commissionLkr, 0),
      net: s.bookings.reduce((a, b) => a + b.shopEarningsLkr, 0),
    }))
    .sort((a, b) => b.gross - a.gross);

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Shop performance & commission report"
        description="Lifetime completed bookings and LKR revenue breakdown"
        action={<ExportCsvButton rows={rows} />}
      />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
            <tr>
              <th className="px-4 py-3">Shop</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Completed</th>
              <th className="px-4 py-3">Gross LKR</th>
              <th className="px-4 py-3">Commission LKR</th>
              <th className="px-4 py-3">Net Shop LKR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {rows.map((r) => (
              <tr key={r.shop}>
                <td className="px-4 py-3 font-semibold text-ink-900">{r.shop}</td>
                <td className="px-4 py-3 text-ink-600">{r.city}</td>
                <td className="px-4 py-3">{r.bookings}</td>
                <td className="px-4 py-3 font-semibold">{formatLkr(r.gross)}</td>
                <td className="px-4 py-3 text-aqua-700">{formatLkr(r.commission)}</td>
                <td className="px-4 py-3 text-emerald-700">{formatLkr(r.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
