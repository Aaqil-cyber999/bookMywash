import { guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { vehicleSchema } from "@/lib/validations";

export async function GET() {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const vehicles = await prisma.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return ok({ vehicles });
}

export async function POST(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, vehicleSchema);
  if (error || !data) return error!;
  const vehicle = await prisma.vehicle.create({
    data: {
      userId: user.id,
      type: data.type,
      make: data.make,
      model: data.model,
      year: data.year ?? null,
      plateNumber: data.plateNumber.toUpperCase(),
      color: data.color || null,
    },
  });
  return ok({ vehicle }, 201);
}
