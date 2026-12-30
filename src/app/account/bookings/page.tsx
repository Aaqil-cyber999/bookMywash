import { CustomerBookingsClient } from "@/components/dashboard/customer-bookings-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccountBookingsPage() {
  const user = (await getCurrentUser())!;
  const rows = await prisma.booking.findMany({
    where: { customerId: user.id },
    include: { shop: { select: { name: true, city: true } }, services: true, review: true },
    orderBy: { appointmentDate: "desc" },
  });

  return (
    <CustomerBookingsClient
      bookings={rows.map((b) => ({
        id: b.id,
        bookingRef: b.bookingRef,
        shopName: b.shop.name,
        shopCity: b.shop.city,
        appointmentDate: b.appointmentDate,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status,
        paymentStatus: b.paymentStatus,
        totalLkr: b.totalLkr,
        vehicleSummary: b.vehicleSummary,
        services: b.services.map((s) => s.serviceName),
        hasReview: !!b.review,
      }))}
    />
  );
}
