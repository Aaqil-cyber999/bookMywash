import { fail, guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;

  const { data, error } = await parseBody(req, reviewSchema);
  if (error || !data) return error!;

  const booking = await prisma.booking.findUnique({
    where: { id: data.bookingId },
    include: { review: true },
  });
  if (!booking || booking.customerId !== user.id) return fail("Booking not found", 404);
  if (booking.status !== "COMPLETED") return fail("Only completed bookings can be reviewed", 400);
  if (booking.review) return fail("You have already reviewed this booking", 409);

  const review = await prisma.review.create({
    data: {
      bookingId: booking.id,
      customerId: user.id,
      shopId: booking.shopId,
      rating: data.rating,
      comment: data.comment,
    },
  });

  const agg = await prisma.review.aggregate({
    where: { shopId: booking.shopId },
    _avg: { rating: true },
    _count: { id: true },
  });
  await prisma.shop.update({
    where: { id: booking.shopId },
    data: {
      ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10,
      reviewCount: agg._count.id,
    },
  });

  return ok({ review }, 201);
}
