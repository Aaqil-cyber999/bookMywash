import { z } from "zod";
import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { isSlotAvailable } from "@/lib/availability";
import { notify } from "@/lib/notify";
import { canCustomerModify } from "@/lib/platform";
import { prisma } from "@/lib/prisma";
import { minutesToTime, timeToMinutes } from "@/lib/utils";

const patchSchema = z.object({
  action: z.enum(["CANCEL", "RESCHEDULE", "STATUS", "ASSIGN_EMPLOYEE"]),
  reason: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"]).optional(),
  employeeId: z.string().nullable().optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { id } = await ctx.params;

  const { data, error } = await parseBody(req, patchSchema);
  if (error || !data) return error!;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { services: true, shop: { select: { name: true, owner: { select: { userId: true } } } } },
  });
  if (!booking) return fail("Booking not found", 404);

  const isOwner = user.role === "SHOP_OWNER" && (await ownerShopId(user)) === booking.shopId;
  const isAdmin = user.role === "SUPER_ADMIN";
  const isCustomer = booking.customerId === user.id;

  if (!isOwner && !isAdmin && !isCustomer) return fail("Forbidden", 403);

  if (data.action === "CANCEL") {
    if (isCustomer && !isAdmin && !isOwner) {
      if (!canCustomerModify(booking.appointmentDate, booking.startTime, booking.status)) {
        return fail("Bookings can only be cancelled at least 2 hours before the appointment", 400);
      }
    }
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancellationReason: data.reason || "Cancelled by user",
        paymentStatus: booking.paymentStatus === "PAID" ? "REFUNDED" : booking.paymentStatus,
      },
    });
    if (booking.paymentStatus === "PAID") {
      await prisma.refund.create({
        data: {
          bookingId: id,
          amountLkr: booking.totalLkr,
          reason: data.reason || "Booking cancelled",
          status: "PROCESSED",
        },
      });
    }
    await notify(booking.customerId, `Booking ${booking.bookingRef} cancelled`, `${booking.shop.name} · ${booking.appointmentDate}`, "BOOKING", `/bookings/${booking.bookingRef}`);
    return ok({ booking: updated });
  }

  if (data.action === "RESCHEDULE") {
    if (!data.date || !data.startTime) return fail("New date and time are required");
    if (isCustomer && !isAdmin && !isOwner) {
      if (!canCustomerModify(booking.appointmentDate, booking.startTime, booking.status)) {
        return fail("Rescheduling is only allowed at least 2 hours before the appointment", 400);
      }
    }
    const duration = booking.services.reduce((s, x) => s + x.durationMinutes, 0) || 60;
    const okSlot = await isSlotAvailable(booking.shopId, data.date, data.startTime, duration, booking.id);
    if (!okSlot) return fail("Selected slot is not available", 409);
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        appointmentDate: data.date,
        startTime: data.startTime,
        endTime: minutesToTime(timeToMinutes(data.startTime) + duration),
      },
    });
    await notify(booking.customerId, `Booking ${booking.bookingRef} rescheduled`, `New time: ${data.date} at ${data.startTime}`, "BOOKING", `/bookings/${booking.bookingRef}`);
    return ok({ booking: updated });
  }

  if (data.action === "STATUS") {
    if (!isOwner && !isAdmin) return fail("Forbidden", 403);
    if (!data.status) return fail("Status required");
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: data.status,
        paymentStatus: data.status === "COMPLETED" ? "PAID" : booking.paymentStatus,
      },
    });
    await notify(
      booking.customerId,
      `Booking ${booking.bookingRef}: ${data.status.replace("_", " ")}`,
      `${booking.shop.name} updated your appointment status.`,
      "BOOKING",
      `/bookings/${booking.bookingRef}`
    );
    return ok({ booking: updated });
  }

  if (data.action === "ASSIGN_EMPLOYEE") {
    if (!isOwner && !isAdmin) return fail("Forbidden", 403);
    const updated = await prisma.booking.update({
      where: { id },
      data: { employeeId: data.employeeId ?? null },
    });
    return ok({ booking: updated });
  }

  return fail("Unsupported action");
}
