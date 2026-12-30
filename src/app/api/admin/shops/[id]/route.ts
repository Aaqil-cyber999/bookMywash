import { z } from "zod";
import { fail, guard, ok, parseBody } from "@/lib/api";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  action: z.enum(["APPROVE", "REJECT", "SUSPEND", "REACTIVATE", "VERIFY", "FEATURE", "COMMISSION"]),
  reason: z.string().optional(),
  value: z.union([z.boolean(), z.number(), z.null()]).optional(),
});

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, schema);
  if (error || !data) return error!;

  const shop = await prisma.shop.findUnique({ where: { id }, include: { owner: { select: { userId: true } } } });
  if (!shop) return fail("Shop not found", 404);

  if (data.action === "APPROVE") {
    await prisma.shop.update({ where: { id }, data: { status: "APPROVED", isVerified: true, rejectionReason: null } });
    await notify(shop.owner.userId, "Shop approved! 🎉", `${shop.name} is now live on BookMyWash.`, "SYSTEM", "/partner/dashboard");
  } else if (data.action === "REJECT") {
    await prisma.shop.update({ where: { id }, data: { status: "REJECTED", rejectionReason: data.reason || "Application did not meet verification requirements." } });
    await notify(shop.owner.userId, "Application rejected", data.reason || "Please review and update your documents.", "SYSTEM", "/partner/dashboard");
  } else if (data.action === "SUSPEND") {
    await prisma.shop.update({ where: { id }, data: { status: "SUSPENDED", rejectionReason: data.reason || "Suspended by administrator." } });
    await notify(shop.owner.userId, "Shop suspended", data.reason || "Please contact BookMyWash support.", "SYSTEM", "/partner/dashboard");
  } else if (data.action === "REACTIVATE") {
    await prisma.shop.update({ where: { id }, data: { status: "APPROVED", rejectionReason: null } });
    await notify(shop.owner.userId, "Shop reactivated", `${shop.name} is live again on BookMyWash.`, "SYSTEM", "/partner/dashboard");
  } else if (data.action === "VERIFY") {
    await prisma.shop.update({ where: { id }, data: { isVerified: Boolean(data.value) } });
  } else if (data.action === "FEATURE") {
    await prisma.shop.update({ where: { id }, data: { isFeatured: Boolean(data.value) } });
  } else if (data.action === "COMMISSION") {
    const newRate = data.value === null || data.value === undefined ? null : Number(data.value);
    if (newRate !== null && (Number.isNaN(newRate) || newRate < 0 || newRate > 50)) {
      return fail("Commission rate must be between 0% and 50%");
    }
    await prisma.shop.update({ where: { id }, data: { commissionRate: newRate } });
    if (newRate !== null) {
      await prisma.commissionRecord.create({
        data: { scope: "SHOP", shopId: id, previousRate: shop.commissionRate, newRate, changedBy: user.name },
      });
    }
  }
  return ok({ ok: true });
}
