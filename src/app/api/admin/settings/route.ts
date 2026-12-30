import { z } from "zod";
import { guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, z.object({ commissionRate: z.number().min(0).max(50) }));
  if (error || !data) return error!;
  const prev = await prisma.platformSetting.findUnique({ where: { key: "commission_rate" } });
  await prisma.platformSetting.upsert({
    where: { key: "commission_rate" },
    update: { value: String(data.commissionRate) },
    create: { key: "commission_rate", value: String(data.commissionRate) },
  });
  await prisma.commissionRecord.create({
    data: {
      scope: "GLOBAL",
      previousRate: prev ? Number(prev.value) : null,
      newRate: data.commissionRate,
      changedBy: user.name,
    },
  });
  return ok({ ok: true });
}
