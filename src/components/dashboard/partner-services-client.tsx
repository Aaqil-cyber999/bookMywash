"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";
import { formatLkr } from "@/lib/utils";

export function PartnerServicesClient({
  services,
  categories,
}: {
  services: { id: string; name: string; categoryName: string; categoryId: string; description: string; priceLkr: number; durationMinutes: number; isActive: boolean }[];
  categories: { id: string; name: string }[];
}) {
  const { call, loading } = useApi();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    name: "",
    categoryId: categories[0]?.id ?? "",
    description: "",
    priceLkr: "2500",
    durationMinutes: "60",
  });

  const filtered = services.filter((s) =>
    `${s.name} ${s.categoryName}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  async function create() {
    const r = await call("/api/partner/services", {
      method: "POST",
      body: {
        ...form,
        priceLkr: Number(form.priceLkr),
        durationMinutes: Number(form.durationMinutes),
        vehicleTypes: ["CAR", "SUV", "VAN"],
        addons: [],
        isActive: true,
      },
      success: "Service created",
    });
    if (r.ok) {
      setOpen(false);
      setForm({ name: "", categoryId: categories[0]?.id ?? "", description: "", priceLkr: "2500", durationMinutes: "60" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services..." className="max-w-xs" />
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add service</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Active</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900">{s.name}</p>
                    <p className="max-w-md truncate text-xs text-ink-400">{s.description}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{s.categoryName}</td>
                  <td className="px-4 py-3 font-semibold text-ink-900">{formatLkr(s.priceLkr)}</td>
                  <td className="px-4 py-3 text-ink-600">{s.durationMinutes} min</td>
                  <td className="px-4 py-3">
                    <Switch
                      checked={s.isActive}
                      onChange={(v) =>
                        call(`/api/partner/services/${s.id}`, { method: "PATCH", body: { isActive: v }, success: v ? "Service activated" : "Service paused" })
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => call(`/api/partner/services/${s.id}`, { method: "DELETE", success: "Service deleted" })}
                      className="cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a wash service"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={create} loading={loading}>Create service</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Service name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Category" required>
            <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (LKR)" required><Input type="number" value={form.priceLkr} onChange={(e) => setForm({ ...form, priceLkr: e.target.value })} /></Field>
            <Field label="Duration (min)" required><Input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} /></Field>
          </div>
          <Field label="Description" required><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}
