import { fail, guard, ok, ownerShopId, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { employeeSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { user, response } = await guard(["SHOP_OWNER"]);
  if (response || !user) return response!;
  const shopId = await ownerShopId(user);
  if (!shopId) return fail("Shop not found", 404);

  const { data, error } = await parseBody(req, employeeSchema);
  if (error || !data) return error!;

  const employee = await prisma.employee.create({
    data: {
      shopId,
      name: data.name,
      role: data.role,
      phone: data.phone || null,
      avatarUrl: data.avatarUrl || null,
      serviceIdsJson: JSON.stringify(data.serviceIds),
      workingHoursJson: JSON.stringify(data.workingHours),
      isAvailable: data.isAvailable,
    },
  });
  return ok({ employee }, 201);
}
