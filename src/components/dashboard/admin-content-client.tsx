"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { useApi } from "@/lib/use-api";

export function AdminContentClient({
  coupons,
  cms,
}: {
  coupons: { id: string; code: string; description: string; discountType: string; discountValue: number; usedCount: number; maxUses: number; isActive: boolean }[];
  cms: { id: string; type: string; title: string; content: string }[];
}) {
  const { call, loading } = useApi();
  const [cForm, setCForm] = useState({ code: "", description: "", discountType: "PERCENTAGE", discountValue: "10", minOrderLkr: "0", expiresAt: "2027-06-01" });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Create discount coupon" />
        <CardBody className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Field label="Code"><Input value={cForm.code} onChange={(e) => setCForm({ ...cForm, code: e.target.value.toUpperCase() })} placeholder="SUMMER15" /></Field>
          <Field label="Description" className="lg:col-span-2"><Input value={cForm.description} onChange={(e) => setCForm({ ...cForm, description: e.target.value })} placeholder="15% off" /></Field>
          <Field label="Type">
            <Select value={cForm.discountType} onChange={(e) => setCForm({ ...cForm, discountType: e.target.value })}>
              <option value="PERCENTAGE">%</option>
              <option value="FIXED">LKR</option>
            </Select>
          </Field>
          <Field label="Value"><Input type="number" value={cForm.discountValue} onChange={(e) => setCForm({ ...cForm, discountValue: e.target.value })} /></Field>
          <div className="flex items-end">
            <Button
              loading={loading}
              className="w-full"
              onClick={async () => {
                const r = await call("/api/admin/coupons", {
                  method: "POST",
                  body: { ...cForm, discountValue: Number(cForm.discountValue), minOrderLkr: Number(cForm.minOrderLkr), maxUses: 500, isActive: true },
                  success: "Coupon created",
                });
                if (r.ok) setCForm({ ...cForm, code: "", description: "" });
              }}
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Active coupons" />
        <div className="divide-y divide-ink-100">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
              <div>
                <p className="font-mono font-bold text-ink-900">{c.code} <Badge tone="aqua">{c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : `LKR ${c.discountValue}`}</Badge></p>
                <p className="text-xs text-ink-400">{c.description} · Used {c.usedCount}/{c.maxUses}</p>
              </div>
              <button onClick={() => call("/api/admin/coupons", { method: "DELETE", body: { id: c.id }, success: "Coupon deleted" })} className="cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="CMS content (banners, FAQs, testimonials)" />
        <div className="divide-y divide-ink-100">
          {cms.map((it) => (
            <div key={it.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <div className="min-w-0">
                <Badge tone="neutral">{it.type}</Badge> <span className="ml-2 font-semibold text-ink-900">{it.title}</span>
                <p className="truncate text-xs text-ink-400">{it.content}</p>
              </div>
              <button onClick={() => call("/api/admin/cms", { method: "DELETE", body: { id: it.id }, success: "Content removed" })} className="cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
