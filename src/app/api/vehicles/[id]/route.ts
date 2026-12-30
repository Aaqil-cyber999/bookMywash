import { fail, guard, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { id } = await ctx.params;
  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v || v.userId !== user.id) return fail("Vehicle not found", 404);
  await prisma.vehicle.delete({ where: { id } });
  return ok({ ok: true });
}
