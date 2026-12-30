"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, StatusBadge } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApi } from "@/lib/use-api";

export function AdminCustomersClient({
  customers,
}: {
  customers: { id: string; name: string; email: string; phone: string | null; status: string; loyaltyPoints: number; bookingCount: number }[];
}) {
  const { call } = useApi();
  const [q, setQ] = useState("");
  const filtered = customers.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers..." className="max-w-xs" />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Points</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900">{c.name}</p>
                    <p className="text-xs text-ink-400">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-600">{c.bookingCount}</td>
                  <td className="px-4 py-3 text-ink-600">{c.loyaltyPoints}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant={c.status === "ACTIVE" ? "outline" : "success"}
                      onClick={() =>
                        call(`/api/admin/users/${c.id}`, {
                          method: "PATCH",
                          body: { status: c.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" },
                          success: c.status === "ACTIVE" ? "Customer suspended" : "Customer reactivated",
                        })
                      }
                    >
                      {c.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
