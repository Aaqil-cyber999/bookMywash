import { PartnerAppointmentsClient } from "@/components/dashboard/partner-appointments-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PartnerAppointmentsPage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) return null;

  const [bookings, employees, blockedSlots] = await Promise.all([
    prisma.booking.findMany({
      where: { shopId },
      include: { customer: { select: { name: true, phone: true } }, services: true },
      orderBy: [{ appointmentDate: "desc" }, { startTime: "desc" }],
      take: 200,
    }),
    prisma.employee.findMany({ where: { shopId }, select: { id: true, name: true } }),
    prisma.blockedSlot.findMany({ where: { shopId }, orderBy: { date: "desc" } }),
  ]);

  return (
    <PartnerAppointmentsClient
      bookings={bookings.map((b) => ({
        id: b.id,
        bookingRef: b.bookingRef,
        customerName: b.customer.name,
        customerPhone: b.customer.phone ?? "",
        vehicleSummary: b.vehicleSummary,
        services: b.services.map((s) => s.serviceName),
        appointmentDate: b.appointmentDate,
        startTime: b.startTime,
        endTime: b.endTime,
        status: b.status,
        paymentStatus: b.paymentStatus,
        totalLkr: b.totalLkr,
        employeeId: b.employeeId,
      }))}
      employees={employees}
      blockedSlots={blockedSlots}
    />
  );
}
