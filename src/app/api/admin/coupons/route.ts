import { z } from "zod";
import { fail, guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { couponSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, couponSchema);
  if (error || !data) return error!;
  const exists = await prisma.coupon.findUnique({ where: { code: data.code } });
  if (exists) return fail("Coupon code already exists", 409);
  const coupon = await prisma.coupon.create({
    data: {
      code: data.code,
      description: data.description,
      discountType: data.discountType,
      discountValue: data.discountValue,
      minOrderLkr: data.minOrderLkr,
      maxUses: data.maxUses,
      expiresAt: new Date(data.expiresAt),
      isActive: data.isActive,
    },
  });
  return ok({ coupon }, 201);
}

export async function DELETE(req: Request) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, z.object({ id: z.string().min(1) }));
  if (error || !data) return error!;
  await prisma.coupon.delete({ where: { id: data.id } });
  return ok({ ok: true });
}
