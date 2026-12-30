import { z } from "zod";
import { guard, ok, parseBody } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { cmsSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, cmsSchema);
  if (error || !data) return error!;
  const item = await prisma.cmsContent.create({
    data: {
      type: data.type,
      title: data.title,
      subtitle: data.subtitle || null,
      content: data.content,
      imageUrl: data.imageUrl || null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    },
  });
  return ok({ item }, 201);
}

export async function DELETE(req: Request) {
  const { user, response } = await guard(["SUPER_ADMIN"]);
  if (response || !user) return response!;
  const { data, error } = await parseBody(req, z.object({ id: z.string().min(1) }));
  if (error || !data) return error!;
  await prisma.cmsContent.delete({ where: { id: data.id } });
  return ok({ ok: true });
}
