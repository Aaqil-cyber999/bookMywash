import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(req, serviceSchema);
  if (error || !data) return error!;

  const service = await prisma.service.create({
    data: {
      shopId,
      categoryId: data.categoryId,
      name: data.name,
      description: data.description,
      priceLkr: data.priceLkr,
      durationMinutes: data.durationMinutes,
      imageUrl: data.imageUrl || null,
      vehicleTypesJson: JSON.stringify(data.vehicleTypes),
      addonsJson: JSON.stringify(data.addons),
      isActive: data.isActive,
    },
  });
  return ok({ service }, 201);
}
