import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { employeeSchema } from "@/lib/validations";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  const { id } = await ctx.params;
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing || existing.shopId !== shopId) return fail("Employee not found", 404);

  const { data, error } = await parseBody(req, employeeSchema.partial());
  if (error || !data) return error!;

  const employee = await prisma.employee.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      ...(data.isAvailable !== undefined ? { isAvailable: data.isAvailable } : {}),
      ...(data.serviceIds !== undefined ? { serviceIdsJson: JSON.stringify(data.serviceIds) } : {}),
    },
  });
  return ok({ employee });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  const { id } = await ctx.params;
  const existing = await prisma.employee.findUnique({ where: { id } });
  if (!existing || existing.shopId !== shopId) return fail("Employee not found", 404);
  await prisma.employee.delete({ where: { id } });
  return ok({ ok: true });
}
