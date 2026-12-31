"use client";

import { useState } from "react";
import { Clock, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/card";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";
import { formatLkr } from "@/lib/utils";

export function PartnerServicesClient({
  services,
  categories,
}: {
  services: {
    id: string;
    name: string;
    categoryName: string;
    categoryId: string;
    description: string;
    priceLkr: number;
    durationMinutes: number;
    isActive: boolean;
  }[];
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
        <div>
          <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">Services</h2>
          <p className="text-xs text-ink-400">
            {services.filter((s) => s.isActive).length} active of {services.length} services
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search services..."
              className="h-10 w-full rounded-full border border-ink-200 bg-white pl-9 pr-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-[#0d1424] dark:text-white"
            />
          </div>
          <Button onClick={() => setOpen(true)} className="shrink-0 rounded-full">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add service</span>
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="dark:border-white/10 dark:bg-[#0d1424]">
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="No services found"
            action={<Button onClick={() => setOpen(true)}>Add service</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:border-aqua-400/50 dark:border-white/10 dark:bg-[#0d1424]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-aqua-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-aqua-700 dark:text-aqua-300">
                    {s.categoryName}
                  </span>
                  <h3 className="mt-1.5 truncate font-display text-base font-bold text-ink-900 dark:text-white">
                    {s.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-400">{s.description}</p>
                </div>
                <Switch
                  checked={s.isActive}
                  onChange={(v) =>
                    call(`/api/partner/services/${s.id}`, {
                      method: "PATCH",
                      body: { isActive: v },
                      success: v ? "Service activated" : "Service paused",
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-3 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="font-display text-base font-bold text-ink-900 dark:text-white">
                    {formatLkr(s.priceLkr)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-ink-50 px-2.5 py-0.5 text-[11px] font-medium text-ink-500 dark:bg-white/5 dark:text-ink-300">
                    <Clock className="h-3 w-3" /> {s.durationMinutes} min
                  </span>
                </div>
                <button
                  onClick={() => call(`/api/partner/services/${s.id}`, { method: "DELETE", success: "Service deleted" })}
                  aria-label="Delete service"
                  className="cursor-pointer rounded-lg p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
          <Field label="Service name" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Category" required>
            <Select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price (LKR)" required>
              <Input type="number" value={form.priceLkr} onChange={(e) => setForm({ ...form, priceLkr: e.target.value })} />
            </Field>
            <Field label="Duration (min)" required>
              <Input type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} />
            </Field>
          </div>
          <Field label="Description" required>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
