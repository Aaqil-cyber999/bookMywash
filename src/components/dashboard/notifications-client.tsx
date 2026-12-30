"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/card";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export function NotificationsClient({
  items,
}: {
  items: { id: string; title: string; message: string; type: string; isRead: boolean; link: string | null; createdAt: string }[];
}) {
  const { call, loading } = useApi();
  return (
    <div className="space-y-4">
      {items.some((i) => !i.isRead) && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" loading={loading} onClick={() => call("/api/notifications", { method: "POST", success: "Marked all as read" })}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        </div>
      )}
      <Card className="divide-y divide-ink-100">
        {items.length === 0 ? (
          <EmptyState icon={<Bell className="h-6 w-6" />} title="All caught up!" description="Notifications about bookings and offers appear here." />
        ) : (
          items.map((n) => (
            <div key={n.id} className={cn("flex items-start justify-between gap-4 p-5", !n.isRead && "bg-aqua-400/5")}>
              <div>
                <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                <p className="mt-0.5 text-sm text-ink-500">{n.message}</p>
                <p className="mt-1 text-xs text-ink-400">{new Date(n.createdAt).toLocaleString("en-LK")}</p>
              </div>
              {n.link && <Link href={n.link} className="shrink-0 text-xs font-semibold text-electric-500 hover:underline">Open</Link>}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
