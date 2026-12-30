import { NotificationsClient } from "@/components/dashboard/notifications-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccountNotificationsPage() {
  const user = (await getCurrentUser())!;
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return <NotificationsClient items={items.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() }))} />;
}
