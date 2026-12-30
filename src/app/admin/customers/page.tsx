import { AdminCustomersClient } from "@/components/dashboard/admin-customers-client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { _count: { select: { bookings: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <AdminCustomersClient
      customers={customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        status: c.status,
        loyaltyPoints: c.loyaltyPoints,
        bookingCount: c._count.bookings,
      }))}
    />
  );
}
