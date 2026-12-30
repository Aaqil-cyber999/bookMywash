import { z } from "zod";
import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(
    req,
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
      reason: z.string().optional(),
    })
  );
  if (error || !data) return error!;
  const slot = await prisma.blockedSlot.create({
    data: { shopId, date: data.date, startTime: data.startTime, endTime: data.endTime, reason: data.reason || null },
  });
  return ok({ slot }, 201);
}

export async function DELETE(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  const { data, error } = await parseBody(req, z.object({ id: z.string().min(1) }));
  if (error || !data) return error!;
  const existing = await prisma.blockedSlot.findUnique({ where: { id: data.id } });
  if (!existing || existing.shopId !== shopId) return fail("Slot not found", 404);
  await prisma.blockedSlot.delete({ where: { id: data.id } });
  return ok({ ok: true });
}
