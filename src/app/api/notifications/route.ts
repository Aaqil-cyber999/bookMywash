import { guard, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const { user, response } = await guard(["CUSTOMER", "SHOP_OWNER", "SUPER_ADMIN"]);
  if (response || !user) return response!;
  await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } });
  return ok({ ok: true });
}
