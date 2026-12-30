"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, StatusBadge } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { useApi } from "@/lib/use-api";
import { formatLkr } from "@/lib/utils";

export function AdminCommissionsClient({
  globalRate,
  history,
  payouts,
}: {
  globalRate: number;
  history: { id: string; scope: string; previousRate: number | null; newRate: number; changedBy: string; createdAt: string }[];
  payouts: { id: string; shopName: string; amountLkr: number; periodStart: string; periodEnd: string; status: string }[];
}) {
  const { call, loading } = useApi();
  const [rate, setRate] = useState(String(globalRate));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Global commission rate" description="Default percentage retained by BookMyWash on every completed booking" />
        <CardBody className="flex flex-wrap items-end gap-3">
          <Field label="Commission %">
            <Input type="number" min={0} max={50} value={rate} onChange={(e) => setRate(e.target.value)} className="w-32" />
          </Field>
          <Button
            loading={loading}
            onClick={() => call("/api/admin/settings", { method: "PATCH", body: { commissionRate: Number(rate) }, success: `Global rate updated to ${rate}%` })}
          >
            Update rate
          </Button>
          <p className="text-xs text-ink-400">
            Example: On a LKR 5,000 booking at {rate}%, platform earns {formatLkr(Math.round((5000 * Number(rate)) / 100))} and shop earns {formatLkr(5000 - Math.round((5000 * Number(rate)) / 100))}.
          </p>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Partner payouts" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Period</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {payouts.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold">{p.shopName}</td>
                  <td className="px-4 py-3 text-xs text-ink-500">{p.periodStart} → {p.periodEnd}</td>
                  <td className="px-4 py-3 font-semibold">{formatLkr(p.amountLkr)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    {p.status !== "PAID" && (
                      <Button size="sm" variant="success" onClick={() => call(`/api/admin/payouts/${p.id}`, { method: "PATCH", body: { status: "PAID" }, success: "Marked as paid" })}>
                        Mark paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Commission change history" />
        <div className="divide-y divide-ink-100">
          {history.map((h) => (
            <div key={h.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span><strong>{h.scope}</strong> changed from {h.previousRate ?? "default"}% → <strong>{h.newRate}%</strong> by {h.changedBy}</span>
              <span className="text-xs text-ink-400">{new Date(h.createdAt).toLocaleDateString("en-LK")}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
