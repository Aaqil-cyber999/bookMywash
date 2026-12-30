import { AdminShopsClient } from "@/components/dashboard/admin-shops-client";
import { getGlobalCommissionRate } from "@/lib/platform";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminShopsPage() {
  const [shops, globalRate] = await Promise.all([
    prisma.shop.findMany({
      include: { _count: { select: { bookings: true } } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    getGlobalCommissionRate(),
  ]);
  return (
    <AdminShopsClient
      globalRate={globalRate}
      shops={shops.map((s) => ({
        id: s.id,
        name: s.name,
        city: s.city,
        email: s.email,
        status: s.status,
        isVerified: s.isVerified,
        isFeatured: s.isFeatured,
        commissionRate: s.commissionRate,
        bookingCount: s._count.bookings,
        ratingAvg: s.ratingAvg,
      }))}
    />
  );
}
