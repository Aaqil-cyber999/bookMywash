import { fail, guard, ok, parseBody } from "@/lib/api";
import { isSlotAvailable } from "@/lib/availability";
import { bookingEmailHtml, notify, sendEmail } from "@/lib/notify";
import {
  getEffectiveCommissionRate,
  LOYALTY_EARN_PER_LKR,
  LOYALTY_MAX_REDEEM_RATIO,
  splitCommission,
  validateCoupon,
} from "@/lib/platform";
import { prisma } from "@/lib/prisma";
import { generateBookingRef, minutesToTime, safeJsonParse, timeToMinutes } from "@/lib/utils";
import { bookingCreateSchema } from "@/lib/validations";

export async function GET() {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;

  const bookings = await prisma.booking.findMany({
    where: { customerId: user.id },
    include: {
      shop: { select: { id: true, name: true, slug: true, city: true, address: true, coverImageUrl: true, phone: true } },
      services: true,
      review: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return ok({ bookings });
}

export async function POST(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;

  const { data, error } = await parseBody(req, bookingCreateSchema);
  if (error || !data) return error!;

  const shop = await prisma.shop.findUnique({
    where: { id: data.shopId },
    include: { owner: { select: { userId: true } } },
  });
  if (!shop || shop.status !== "APPROVED") return fail("Shop not found or unavailable", 404);

  const service = await prisma.service.findUnique({ where: { id: data.serviceId } });
  if (!service || service.shopId !== shop.id || !service.isActive) {
    return fail("Selected service is not available", 400);
  }

  const allAddons = safeJsonParse<{ id: string; name: string; priceLkr: number; durationMinutes: number }[]>(
    service.addonsJson,
    []
  );
  const selectedAddons = allAddons.filter((a) => data.addonIds.includes(a.id));

  const subtotalLkr = service.priceLkr + selectedAddons.reduce((s, a) => s + a.priceLkr, 0);
  const totalDuration = service.durationMinutes + selectedAddons.reduce((s, a) => s + a.durationMinutes, 0);

  // Prevent double bookings!
  const available = await isSlotAvailable(shop.id, data.date, data.startTime, totalDuration);
  if (!available) {
    return fail("That time slot was just taken or is unavailable. Please choose another slot.", 409);
  }

  let discountLkr = 0;
  let couponCode: string | null = null;
  if (data.couponCode) {
    const cRes = await validateCoupon(data.couponCode, subtotalLkr);
    if (!cRes.ok) return fail(cRes.error, 400);
    discountLkr += cRes.discount;
    couponCode = cRes.coupon.code;
  }

  let pointsRedeemed = 0;
  if (data.useLoyaltyPoints && user.loyaltyPoints > 0) {
    const maxRedeem = Math.floor(subtotalLkr * LOYALTY_MAX_REDEEM_RATIO);
    pointsRedeemed = Math.min(user.loyaltyPoints, maxRedeem, Math.max(0, subtotalLkr - discountLkr));
    discountLkr += pointsRedeemed;
  }

  const totalLkr = Math.max(0, subtotalLkr - discountLkr);
  const commissionRate = await getEffectiveCommissionRate(shop.id);
  const { commissionLkr, shopEarningsLkr } = splitCommission(totalLkr, commissionRate);

  const endTime = minutesToTime(timeToMinutes(data.startTime) + totalDuration);
  const bookingRef = generateBookingRef();
  const paymentStatus = data.paymentMethod === "CARD" ? "PAID" : "PENDING";
  const vehicleLabel = [data.vehicleMake, data.vehicleModel].filter(Boolean).join(" ").trim();
  const vehicleSummary = `${data.vehicleType} · ${vehicleLabel} (${data.plateNumber.toUpperCase()})`;

  let vehicleId = data.vehicleId ?? null;
  if (!vehicleId && data.saveVehicle) {
    const v = await prisma.vehicle.create({
      data: {
        userId: user.id,
        type: data.vehicleType,
        make: data.vehicleMake,
        model: data.vehicleModel,
        plateNumber: data.plateNumber.toUpperCase(),
      },
    });
    vehicleId = v.id;
  }

  const booking = await prisma.booking.create({
    data: {
      bookingRef,
      customerId: user.id,
      shopId: shop.id,
      vehicleId,
      vehicleSummary,
      appointmentDate: data.date,
      startTime: data.startTime,
      endTime,
      status: data.paymentMethod === "CARD" ? "CONFIRMED" : "PENDING",
      paymentStatus,
      paymentMethod: data.paymentMethod,
      subtotalLkr,
      discountLkr,
      totalLkr,
      commissionRate,
      commissionLkr,
      shopEarningsLkr,
      couponCode,
      notes: data.notes || null,
      qrData: `BOOKMYWASH:${bookingRef}`,
      services: {
        create: [
          {
            serviceId: service.id,
            serviceName: service.name,
            priceLkr: service.priceLkr,
            durationMinutes: service.durationMinutes,
            isAddon: false,
          },
          ...selectedAddons.map((a) => ({
            serviceId: service.id,
            serviceName: a.name,
            priceLkr: a.priceLkr,
            durationMinutes: a.durationMinutes,
            isAddon: true,
          })),
        ],
      },
    },
  });

  if (paymentStatus === "PAID") {
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        amountLkr: totalLkr,
        method: data.paymentMethod,
        status: "PAID",
        transactionRef: `TXN-${bookingRef.slice(4)}-${Date.now().toString().slice(-4)}`,
      },
    });
  }

  if (couponCode) {
    await prisma.coupon.update({ where: { code: couponCode }, data: { usedCount: { increment: 1 } } });
  }

  const earnedPoints = Math.floor(totalLkr / LOYALTY_EARN_PER_LKR);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      loyaltyPoints: {
        increment: earnedPoints - pointsRedeemed,
      },
    },
  });

  await notify(
    user.id,
    `Booking ${bookingRef} received`,
    `${shop.name} · ${data.date} at ${data.startTime}`,
    "BOOKING",
    `/bookings/${bookingRef}`
  );
  await notify(
    shop.owner.userId,
    `New booking ${bookingRef}`,
    `${data.customerName} booked ${service.name} for ${data.date} at ${data.startTime}`,
    "BOOKING",
    `/partner/dashboard/appointments`
  );

  await sendEmail(
    user.email,
    `BookMyWash Confirmation — ${bookingRef}`,
    bookingEmailHtml({
      bookingRef,
      customerName: data.customerName,
      shopName: shop.name,
      shopAddress: shop.address,
      date: data.date,
      time: data.startTime,
      services: [service.name, ...selectedAddons.map((a) => a.name)],
      vehicle: vehicleSummary,
      total: totalLkr,
      paymentStatus,
    })
  );

  return ok({ booking: { id: booking.id, bookingRef: booking.bookingRef } }, 201);
}
