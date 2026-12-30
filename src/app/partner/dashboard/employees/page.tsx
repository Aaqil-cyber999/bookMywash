import { PartnerEmployeesClient } from "@/components/dashboard/partner-employees-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PartnerEmployeesPage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) return null;
  const employees = await prisma.employee.findMany({
    where: { shopId },
    include: { _count: { select: { bookings: true } } },
  });
  return (
    <PartnerEmployeesClient
      employees={employees.map((e) => ({
        id: e.id,
        name: e.name,
        role: e.role,
        phone: e.phone,
        isAvailable: e.isAvailable,
        bookingCount: e._count.bookings,
      }))}
    />
  );
}
