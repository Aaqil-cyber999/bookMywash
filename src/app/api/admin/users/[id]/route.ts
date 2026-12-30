import { z } from "zod";
import { fail, guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { id } = await ctx.params;
  const { data, error } = await parseBody(req, z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) }));
  if (error || !data) return error!;
  if (id === user.id) return fail("Cannot suspend your own admin account", 400);
  await prisma.user.update({ where: { id }, data: { status: data.status } });
  return ok({ ok: true });
}
