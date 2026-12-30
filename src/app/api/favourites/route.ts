import { z } from "zod";
import { guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;

  const { data, error } = await parseBody(req, z.object({ shopId: z.string().min(1) }));
  if (error || !data) return error!;

  const existing = await prisma.favourite.findUnique({
    where: { userId_shopId: { userId: user.id, shopId: data.shopId } },
  });
  if (existing) {
    await prisma.favourite.delete({ where: { id: existing.id } });
    return ok({ favourited: false });
  }
  await prisma.favourite.create({ data: { userId: user.id, shopId: data.shopId } });
  return ok({ favourited: true });
}
