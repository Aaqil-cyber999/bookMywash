import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { todayLocal } from "@/lib/availability";
import { prisma } from "@/lib/prisma";

const createQueueSchema = z.object({
  shopId: z.string().min(1),
  customerName: z.string().trim().min(1, "Name is required").max(80),
  customerPhone: z.string().trim().max(25).optional(),
  vehicleSummary: z.string().trim().max(80).optional(),
  serviceName: z.string().trim().max(80).optional(),
  source: z.enum(["ONLINE", "WALK_IN"]).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get("shopId");
  const date = searchParams.get("date") || todayLocal();

  if (shopId) {
    const tickets = await prisma.queueTicket.findMany({
      where: { shopId, date },
      orderBy: { seqNumber: "asc" },
    });

    const user = await getCurrentUser();
    const canManage =
      !!user &&
      (user.role === "SUPER_ADMIN" ||
        user.shopOwner?.shops.some((s) => s.id === shopId));

    const serving = tickets.filter((t) => t.status === "IN_PROGRESS");
    const waiting = tickets.filter((t) => t.status === "WAITING");
    const completedToday = tickets.filter((t) => t.status === "COMPLETED").length;

    return NextResponse.json({
      date,
      serving: serving.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber,
        serviceName: t.serviceName,
        startedAt: t.startedAt,
      })),
      waitingCount: waiting.length,
      completedToday,
      avgMinutes: 20,
      tickets: canManage
        ? tickets
        : tickets
            .filter((t) => t.status === "WAITING" || t.status === "IN_PROGRESS")
            .map((t) => ({
              id: t.id,
              ticketNumber: t.ticketNumber,
              seqNumber: t.seqNumber,
              status: t.status,
              serviceName: t.serviceName,
              startedAt: t.startedAt,
              createdAt: t.createdAt,
            })),
    });
  }

  // No shopId: admin-only overview of all shops' today queue tickets
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tickets = await prisma.queueTicket.findMany({
    where: { date },
    include: { shop: { select: { id: true, name: true, city: true, slug: true } } },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ date, tickets });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createQueueSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const shop = await prisma.shop.findUnique({ where: { id: parsed.data.shopId } });
  if (!shop || shop.status !== "APPROVED") {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const isStaff =
    !!user &&
    (user.role === "SUPER_ADMIN" ||
      user.shopOwner?.shops.some((s) => s.id === shop.id));

  const date = todayLocal();
  const last = await prisma.queueTicket.findFirst({
    where: { shopId: shop.id, date },
    orderBy: { seqNumber: "desc" },
    select: { seqNumber: true },
  });

  const seqNumber = (last?.seqNumber ?? 0) + 1;
  const ticketNumber = `Q-${String(seqNumber).padStart(3, "0")}`;

  const ticket = await prisma.queueTicket.create({
    data: {
      shopId: shop.id,
      ticketNumber,
      seqNumber,
      date,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone || null,
      vehicleSummary: parsed.data.vehicleSummary || null,
      serviceName: parsed.data.serviceName || null,
      source: isStaff ? parsed.data.source ?? "WALK_IN" : "ONLINE",
      status: "WAITING",
    },
    include: { shop: { select: { id: true, name: true, city: true, slug: true } } },
  });

  return NextResponse.json({ ticket }, { status: 201 });
}
