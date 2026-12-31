import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  status: z.enum(["WAITING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
});

async function authorize(ticketId: string) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };

  const ticket = await prisma.queueTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) return { error: NextResponse.json({ error: "Ticket not found" }, { status: 404 }) };

  const canManage =
    user.role === "SUPER_ADMIN" ||
    user.shopOwner?.shops.some((s) => s.id === ticket.shopId);

  if (!canManage) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { ticket };
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await authorize(id);
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const nextStatus = parsed.data.status;
  const data: {
    status: string;
    startedAt?: Date | null;
    completedAt?: Date | null;
  } = { status: nextStatus };

  if (nextStatus === "IN_PROGRESS" && !auth.ticket.startedAt) {
    data.startedAt = new Date();
  } else if (nextStatus === "COMPLETED") {
    data.completedAt = new Date();
    if (!auth.ticket.startedAt) data.startedAt = new Date();
  } else if (nextStatus === "WAITING") {
    data.startedAt = null;
    data.completedAt = null;
  }

  const updated = await prisma.queueTicket.update({
    where: { id },
    data,
    include: { shop: { select: { id: true, name: true, city: true, slug: true } } },
  });

  return NextResponse.json({ ticket: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await authorize(id);
  if ("error" in auth) return auth.error;

  await prisma.queueTicket.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
