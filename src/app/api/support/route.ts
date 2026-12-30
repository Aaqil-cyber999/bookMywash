import { ok, parseBody } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supportSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, supportSchema);
  if (error || !data) return error!;
  const session = await getSession();
  const ticket = await prisma.supportTicket.create({
    data: {
      userId: session?.userId ?? null,
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    },
  });
  return ok({ ticket }, 201);
}
