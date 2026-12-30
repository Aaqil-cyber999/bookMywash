import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validations";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  const { id } = await ctx.params;

  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing || existing.shopId !== shopId) return fail("Service not found", 404);

  const { data, error } = await parseBody(req, serviceSchema.partial());
  if (error || !data) return error!;

  const service = await prisma.service.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.priceLkr !== undefined ? { priceLkr: data.priceLkr } : {}),
      ...(data.durationMinutes !== undefined ? { durationMinutes: data.durationMinutes } : {}),
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
      ...(data.vehicleTypes !== undefined ? { vehicleTypesJson: JSON.stringify(data.vehicleTypes) } : {}),
      ...(data.addons !== undefined ? { addonsJson: JSON.stringify(data.addons) } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
  });
  return ok({ service });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  const { id } = await ctx.params;
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing || existing.shopId !== shopId) return fail("Service not found", 404);
  await prisma.service.delete({ where: { id } });
  return ok({ ok: true });
}
