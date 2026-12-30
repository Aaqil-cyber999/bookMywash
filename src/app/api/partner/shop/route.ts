import { z } from "zod";
import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { shopUpdateSchema } from "@/lib/validations";

export async function PATCH(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(req, shopUpdateSchema);
  if (error || !data) return error!;

  const shop = await prisma.shop.update({
    where: { id: shopId },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.latitude !== undefined ? { latitude: data.latitude } : {}),
      ...(data.longitude !== undefined ? { longitude: data.longitude } : {}),
      ...(data.coverImageUrl !== undefined ? { coverImageUrl: data.coverImageUrl } : {}),
      ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl } : {}),
      ...(data.isVisible !== undefined ? { isVisible: data.isVisible } : {}),
      ...(data.bayCount !== undefined ? { bayCount: data.bayCount } : {}),
      ...(data.openingHours !== undefined ? { openingHoursJson: JSON.stringify(data.openingHours) } : {}),
      ...(data.facilities !== undefined ? { facilitiesJson: JSON.stringify(data.facilities) } : {}),
    },
  });
  return ok({ shop });
}

export async function POST(req: Request) {
  // Add a gallery image
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(req, z.object({ url: z.string().min(1), caption: z.string().optional() }));
  if (error || !data) return error!;
  const image = await prisma.shopImage.create({ data: { shopId, url: data.url, caption: data.caption || null } });
  return ok({ image }, 201);
}

export async function DELETE(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(req, z.object({ imageId: z.string().min(1) }));
  if (error || !data) return error!;
  const img = await prisma.shopImage.findUnique({ where: { id: data.imageId } });
  if (!img || img.shopId !== shopId) return fail("Image not found", 404);
  await prisma.shopImage.delete({ where: { id: img.id } });
  return ok({ ok: true });
}
