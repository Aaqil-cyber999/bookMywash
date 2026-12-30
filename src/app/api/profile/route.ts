import { fail, guard, ok, parseBody } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { passwordSchema, profileSchema } from "@/lib/validations";

export async function PATCH(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, profileSchema);
  if (error || !data) return error!;

  await prisma.user.update({
    where: { id: user.id },
    data: { name: data.name, phone: data.phone, ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}) },
  });
  if (user.role === "CUSTOMER") {
    await prisma.customerProfile.upsert({
      where: { userId: user.id },
      update: { defaultCity: data.defaultCity ?? "Colombo", address: data.address || null },
      create: { userId: user.id, defaultCity: data.defaultCity ?? "Colombo", address: data.address || null },
    });
  }
  return ok({ ok: true });
}

export async function PUT(req: Request) {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, passwordSchema);
  if (error || !data) return error!;
  const full = await prisma.user.findUnique({ where: { id: user.id } });
  if (!full || !(await verifyPassword(data.currentPassword, full.passwordHash))) {
    return fail("Current password is incorrect", 400);
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(data.newPassword) },
  });
  return ok({ ok: true });
}
