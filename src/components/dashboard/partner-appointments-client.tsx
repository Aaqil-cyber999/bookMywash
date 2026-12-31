"use client";

import { useState } from "react";
import { Ban, Calendar, Car, Clock, Search, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, EmptyState, StatusBadge } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Modal, Tabs, usePaginated, Pagination } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";
import { formatLkr } from "@/lib/utils";

export function PartnerAppointmentsClient({
  bookings,
  employees,
  blockedSlots,
}: {
  bookings: {
    id: string;
    bookingRef: string;
    customerName: string;
    customerPhone: string;
    vehicleSummary: string;
    services: string[];
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: string;
    paymentStatus: string;
    totalLkr: number;
    employeeId: string | null;
  }[];
  employees: { id: string; name: string }[];
  blockedSlots: { id: string; date: string; startTime: string; endTime: string; reason: string | null }[];
}) {
  const { call, loading } = useApi();
  const [tab, setTab] = useState("ALL");
  const [q, setQ] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const [blockForm, setBlockForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    startTime: "12:00",
    endTime: "14:00",
    reason: "Maintenance",
  });

  const filtered = bookings.filter((b) => {
    if (tab !== "ALL" && b.status !== tab) return false;
    if (q.trim()) {
      const hay = `${b.bookingRef} ${b.customerName} ${b.vehicleSummary} ${b.services.join(" ")}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });
  const pg = usePaginated(filtered, 10);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">Bookings</h2>
          <p className="text-xs text-ink-400">{bookings.length} total appointments</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search ref, customer..."
              className="h-10 w-full rounded-full border border-ink-200 bg-white pl-9 pr-3 text-base text-ink-900 placeholder:text-ink-400 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-[#0d1424] dark:text-white"
            />
          </div>
          <Button variant="outline" onClick={() => setBlockOpen(true)} className="shrink-0 rounded-full">
            <Ban className="h-4 w-4" />
            <span className="hidden sm:inline">Block slot</span>
          </Button>
        </div>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "ALL", label: "All", count: bookings.length },
            { value: "PENDING", label: "Pending", count: bookings.filter((b) => b.status === "PENDING").length },
            { value: "CONFIRMED", label: "Confirmed", count: bookings.filter((b) => b.status === "CONFIRMED").length },
            { value: "IN_PROGRESS", label: "Active", count: bookings.filter((b) => b.status === "IN_PROGRESS").length },
            { value: "COMPLETED", label: "Done", count: bookings.filter((b) => b.status === "COMPLETED").length },
          ]}
        />
      </div>

      {pg.slice.length === 0 ? (
        <Card className="dark:border-white/10 dark:bg-[#0d1424]">
          <EmptyState icon={<Calendar className="h-6 w-6" />} title="No matching bookings" />
        </Card>
      ) : (
        <div className="grid gap-3">
          {pg.slice.map((b) => (
            <div
              key={b.id}
              className="flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:border-aqua-400/50 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-[#0d1424]"
            >
              {/* Left: Time + Customer + Service */}
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-ink-50 py-2 text-center dark:bg-white/5">
                  <span className="text-xs font-bold text-ink-900 dark:text-white">{b.startTime}</span>
                  <span className="text-[10px] text-ink-400">{b.appointmentDate.slice(5)}</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{b.customerName}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-300">
                    {b.services.join(", ")}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-400">
                    <span className="font-mono font-semibold text-ink-500 dark:text-ink-300">{b.bookingRef}</span>
                    <span className="inline-flex items-center gap-1">
                      <Car className="h-3 w-3" /> {b.vehicleSummary}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {b.startTime}–{b.endTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Amount + Staff + Status controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 pt-3 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-white/10">
                <p className="font-display text-base font-bold text-ink-900 dark:text-white">
                  {formatLkr(b.totalLkr)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-ink-50/70 px-2.5 py-1 text-xs dark:border-white/15 dark:bg-white/5">
                    <User className="h-3 w-3 text-ink-400" />
                    <select
                      value={b.employeeId ?? ""}
                      onChange={(e) =>
                        call(`/api/bookings/${b.id}`, {
                          method: "PATCH",
                          body: { action: "ASSIGN_EMPLOYEE", employeeId: e.target.value || null },
                          success: "Staff assigned",
                        })
                      }
                      className="cursor-pointer bg-transparent text-xs font-medium text-ink-700 focus:outline-none dark:text-ink-200"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((em) => (
                        <option key={em.id} value={em.id}>{em.name}</option>
                      ))}
                    </select>
                  </label>
                  <select
                    value={b.status}
                    onChange={(e) =>
                      call(`/api/bookings/${b.id}`, {
                        method: "PATCH",
                        body: { action: "STATUS", status: e.target.value },
                        success: "Status updated",
                      })
                    }
                    className="cursor-pointer rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-semibold text-ink-800 focus:border-aqua-500 focus:outline-none dark:border-white/15 dark:bg-white/10 dark:text-white"
                  >
                    {["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"].map((s) => (
                      <option key={s} value={s}>{s.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pg.pageCount > 1 && (
        <div className="flex justify-center">
          <Pagination page={pg.page} pageCount={pg.pageCount} onChange={pg.setPage} />
        </div>
      )}

      {blockedSlots.length > 0 && (
        <Card className="dark:border-white/10 dark:bg-[#0d1424]">
          <CardHeader title="Blocked time slots" />
          <CardBody className="grid gap-2 sm:grid-cols-2">
            {blockedSlots.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50/50 px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-white/5"
              >
                <span className="truncate text-ink-700 dark:text-ink-200">
                  <strong>{s.date}</strong> · {s.startTime}–{s.endTime}
                  {s.reason && <span className="text-ink-400"> ({s.reason})</span>}
                </span>
                <button
                  onClick={() => call("/api/partner/blocked-slots", { method: "DELETE", body: { id: s.id }, success: "Slot unblocked" })}
                  aria-label="Unblock slot"
                  className="shrink-0 cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      <Modal
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        title="Block unavailable time slot"
        footer={
          <>
            <Button variant="outline" onClick={() => setBlockOpen(false)}>Cancel</Button>
            <Button
              loading={loading}
              onClick={async () => {
                const r = await call("/api/partner/blocked-slots", { method: "POST", body: blockForm, success: "Slot blocked" });
                if (r.ok) setBlockOpen(false);
              }}
            >
              Block slot
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" className="sm:col-span-2">
            <Input type="date" value={blockForm.date} onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })} />
          </Field>
          <Field label="Start time">
            <Input type="time" value={blockForm.startTime} onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })} />
          </Field>
          <Field label="End time">
            <Input type="time" value={blockForm.endTime} onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })} />
          </Field>
          <Field label="Reason" className="sm:col-span-2">
            <Input value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
