import { z } from "zod";
import { fail, guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, z.object({ status: z.enum(["PENDING", "PROCESSING", "PAID"]) }));
  if (error || !data) return error!;
  const existing = await prisma.payout.findUnique({ where: { id } });
  if (!existing) return fail("Payout not found", 404);
  const payout = await prisma.payout.update({
    where: { id },
    data: {
      status: data.status,
      ...(data.status === "PAID" ? { paidAt: new Date(), reference: existing.reference || `PO-${Date.now().toString().slice(-6)}` } : {}),
    },
  });
  return ok({ payout });
}
