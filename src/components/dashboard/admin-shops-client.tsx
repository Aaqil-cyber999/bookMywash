"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, StatusBadge } from "@/components/ui/card";
import { Input, Switch } from "@/components/ui/input";
import { ConfirmDialog, Tabs } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";

export function AdminShopsClient({
  shops,
  globalRate,
}: {
  shops: {
    id: string;
    name: string;
    city: string;
    email: string;
    status: string;
    isVerified: boolean;
    isFeatured: boolean;
    commissionRate: number | null;
    bookingCount: number;
    ratingAvg: number;
  }[];
  globalRate: number;
}) {
  const { call, loading } = useApi();
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const filtered = shops.filter((s) => {
    if (tab !== "ALL" && s.status !== tab) return false;
    if (q.trim() && !`${s.name} ${s.city} ${s.email}`.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shop name, city or email..." className="max-w-xs" />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "ALL", label: "All", count: shops.length },
          { value: "PENDING", label: "Pending", count: shops.filter((s) => s.status === "PENDING").length },
          { value: "APPROVED", label: "Approved", count: shops.filter((s) => s.status === "APPROVED").length },
          { value: "SUSPENDED", label: "Suspended", count: shops.filter((s) => s.status === "SUSPENDED").length },
          { value: "REJECTED", label: "Rejected", count: shops.filter((s) => s.status === "REJECTED").length },
        ]}
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Commission %</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900">{s.name}</p>
                    <p className="text-xs text-ink-400">{s.city} · {s.email}</p>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={s.isFeatured}
                      onChange={(v) => call(`/api/admin/shops/${s.id}`, { method: "PATCH", body: { action: "FEATURE", value: v }, success: "Updated" })}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      defaultValue={s.commissionRate ?? globalRate}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val !== (s.commissionRate ?? globalRate)) {
                          call(`/api/admin/shops/${s.id}`, { method: "PATCH", body: { action: "COMMISSION", value: val }, success: `Commission set to ${val}%` });
                        }
                      }}
                      className="w-16 rounded-lg border border-ink-200 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3 text-ink-600">{s.bookingCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {s.status === "PENDING" && (
                        <>
                          <Button size="sm" variant="success" onClick={() => call(`/api/admin/shops/${s.id}`, { method: "PATCH", body: { action: "APPROVE" }, success: "Shop approved!" })}>
                            Approve
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => setRejectId(s.id)}>Reject</Button>
                        </>
                      )}
                      {s.status === "APPROVED" && (
                        <Button size="sm" variant="outline" onClick={() => call(`/api/admin/shops/${s.id}`, { method: "PATCH", body: { action: "SUSPEND" }, success: "Shop suspended" })}>
                          Suspend
                        </Button>
                      )}
                      {(s.status === "SUSPENDED" || s.status === "REJECTED") && (
                        <Button size="sm" variant="primary" onClick={() => call(`/api/admin/shops/${s.id}`, { method: "PATCH", body: { action: "REACTIVATE" }, success: "Shop reactivated" })}>
                          Reactivate
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={!!rejectId}
        onClose={() => setRejectId(null)}
        loading={loading}
        title="Reject shop application"
        description="Provide a reason that will be shown to the shop owner."
        confirmLabel="Reject"
        onConfirm={async () => {
          if (!rejectId) return;
          const r = await call(`/api/admin/shops/${rejectId}`, { method: "PATCH", body: { action: "REJECT", reason }, success: "Application rejected" });
          if (r.ok) {
            setRejectId(null);
            setReason("");
          }
        }}
      >
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Invalid BR certificate" />
      </ConfirmDialog>
    </div>
  );
}
