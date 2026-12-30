import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HeaderClient } from "./header-client";

export async function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const session = await getSession();
  let unread = 0;
  if (session) {
    unread = await prisma.notification.count({ where: { userId: session.userId, isRead: false } });
  }
  return <HeaderClient session={session} transparent={transparent} unread={unread} />;
}
