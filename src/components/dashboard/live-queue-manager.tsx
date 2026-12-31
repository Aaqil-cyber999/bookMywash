"use client";

import { useState } from "react";
import { Check, Play, Plus, Radio, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, EmptyState } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";
import { cn } from "@/lib/utils";

export interface QueueTicketItem {
  id: string;
  shopId: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string | null;
  vehicleSummary: string | null;
  serviceName: string | null;
  source: string;
  status: string;
  shopName?: string;
}

export function LiveQueueManager({
  tickets,
  shops,
  defaultShopId,
  title = "Live queue",
  compact = false,
}: {
  tickets: QueueTicketItem[];
  shops?: { id: string; name: string }[];
  defaultShopId?: string;
  title?: string;
  compact?: boolean;
}) {
  const { call, loading } = useApi();
  const [filterShopId, setFilterShopId] = useState(defaultShopId ?? "ALL");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    shopId: defaultShopId ?? shops?.[0]?.id ?? "",
    customerName: "",
    customerPhone: "",
    vehicleSummary: "",
    serviceName: "",
  });

  const visible = tickets.filter((t) => {
    if (filterShopId !== "ALL" && t.shopId !== filterShopId) return false;
    return true;
  });
  const active = visible.filter((t) => t.status === "WAITING" || t.status === "IN_PROGRESS");
  const waitingCount = visible.filter((t) => t.status === "WAITING").length;
  const servingCount = visible.filter((t) => t.status === "IN_PROGRESS").length;
  const list = compact ? active.slice(0, 6) : visible;

  async function addTicket() {
    if (!form.shopId || !form.customerName.trim()) return;
    const r = await call("/api/queue", {
      method: "POST",
      body: {
        shopId: form.shopId,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim() || undefined,
        vehicleSummary: form.vehicleSummary.trim() || undefined,
        serviceName: form.serviceName.trim() || undefined,
        source: "WALK_IN",
      },
      success: "Queue ticket added",
    });
    if (r.ok) {
      setOpen(false);
      setForm({
        shopId: defaultShopId ?? shops?.[0]?.id ?? "",
        customerName: "",
        customerPhone: "",
        vehicleSummary: "",
        serviceName: "",
      });
    }
  }

  return (
    <Card className="overflow-hidden dark:border-white/10 dark:bg-[#0d1424]">
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Radio className="h-4 w-4 text-emerald-500" />
            {title}
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {servingCount} active · {waitingCount} waiting
            </span>
          </span>
        }
        action={
          <div className="flex items-center gap-2">
            {shops && shops.length > 1 && !defaultShopId && (
              <select
                value={filterShopId}
                onChange={(e) => setFilterShopId(e.target.value)}
                className="h-9 rounded-full border border-ink-200 bg-white px-3 text-xs font-medium text-ink-700 dark:border-white/15 dark:bg-white/10 dark:text-white"
              >
                <option value="ALL">All shops</option>
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            )}
            <Button
              size="sm"
              onClick={() => setOpen(true)}
              className="rounded-full bg-aqua-400 text-ink-950 hover:bg-aqua-300"
            >
              <Plus className="h-3.5 w-3.5" /> Add ticket
            </Button>
          </div>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<Radio className="h-5 w-5" />}
          title="No queue tickets today"
        />
      ) : (
        <div className="divide-y divide-ink-100 dark:divide-white/10">
          {list.map((t) => {
            const isServing = t.status === "IN_PROGRESS";
            const isWaiting = t.status === "WAITING";
            return (
              <div
                key={t.id}
                className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={cn(
                      "flex h-11 w-16 shrink-0 flex-col items-center justify-center rounded-xl font-mono text-xs font-bold",
                      isServing
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : isWaiting
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "bg-ink-100 text-ink-500 dark:bg-white/5 dark:text-ink-400"
                    )}
                  >
                    {t.ticketNumber}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink-900 dark:text-white">
                        {t.customerName}
                      </p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                          isServing
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : isWaiting
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-ink-100 text-ink-500 dark:bg-white/10 dark:text-ink-300"
                        )}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="truncate text-xs text-ink-400">
                      {[t.shopName, t.serviceName, t.vehicleSummary, t.source === "WALK_IN" ? "Walk-in" : "Online"]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {isWaiting && (
                    <Button
                      size="sm"
                      disabled={loading}
                      onClick={() =>
                        call(`/api/queue/${t.id}`, {
                          method: "PATCH",
                          body: { status: "IN_PROGRESS" },
                          success: `${t.ticketNumber} started`,
                        })
                      }
                      className="rounded-full bg-emerald-600 text-white hover:bg-emerald-500"
                    >
                      <Play className="h-3.5 w-3.5" /> Start
                    </Button>
                  )}
                  {isServing && (
                    <Button
                      size="sm"
                      disabled={loading}
                      onClick={() =>
                        call(`/api/queue/${t.id}`, {
                          method: "PATCH",
                          body: { status: "COMPLETED" },
                          success: `${t.ticketNumber} completed`,
                        })
                      }
                      className="rounded-full bg-aqua-400 text-ink-950 hover:bg-aqua-300"
                    >
                      <Check className="h-3.5 w-3.5" /> Complete
                    </Button>
                  )}
                  {(isWaiting || isServing) && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        call(`/api/queue/${t.id}`, {
                          method: "PATCH",
                          body: { status: "CANCELLED" },
                          success: `${t.ticketNumber} cancelled`,
                        })
                      }
                      aria-label="Cancel ticket"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-ink-200 text-ink-500 hover:bg-red-50 hover:text-red-600 dark:border-white/15 dark:hover:bg-red-500/15"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      call(`/api/queue/${t.id}`, {
                        method: "DELETE",
                        success: "Ticket removed",
                      })
                    }
                    aria-label="Delete ticket"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add queue ticket"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={addTicket} loading={loading}>Add to queue</Button>
          </>
        }
      >
        <div className="space-y-4">
          {shops && shops.length > 0 && !defaultShopId && (
            <Field label="Shop" required>
              <Select
                value={form.shopId}
                onChange={(e) => setForm({ ...form, shopId: e.target.value })}
              >
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </Field>
          )}
          <Field label="Customer name" required>
            <Input
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="e.g. Nimal Silva"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone">
              <Input
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="07X XXX XXXX"
              />
            </Field>
            <Field label="Vehicle model">
              <Input
                value={form.vehicleSummary}
                onChange={(e) => setForm({ ...form, vehicleSummary: e.target.value })}
                placeholder="e.g. Aqua"
              />
            </Field>
          </div>
          <Field label="Service">
            <Input
              value={form.serviceName}
              onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
              placeholder="e.g. Full body wash"
            />
          </Field>
        </div>
      </Modal>
    </Card>
  );
}
