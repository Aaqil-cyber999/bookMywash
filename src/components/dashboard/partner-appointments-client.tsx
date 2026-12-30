"use client";

import { useState } from "react";
import { Ban, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, StatusBadge } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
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
      const hay = `${b.bookingRef} ${b.customerName} ${b.vehicleSummary}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });
  const pg = usePaginated(filtered, 12);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ref, customer or vehicle..." className="max-w-xs" />
        <Button variant="outline" onClick={() => setBlockOpen(true)}>
          <Ban className="h-4 w-4" /> Block time slot
        </Button>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "ALL", label: "All", count: bookings.length },
          { value: "PENDING", label: "Pending", count: bookings.filter((b) => b.status === "PENDING").length },
          { value: "CONFIRMED", label: "Confirmed", count: bookings.filter((b) => b.status === "CONFIRMED").length },
          { value: "IN_PROGRESS", label: "In progress", count: bookings.filter((b) => b.status === "IN_PROGRESS").length },
          { value: "COMPLETED", label: "Completed", count: bookings.filter((b) => b.status === "COMPLETED").length },
        ]}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50/70 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3">Ref / Date</th>
                <th className="px-4 py-3">Customer / Vehicle</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {pg.slice.map((b) => (
                <tr key={b.id} className="hover:bg-ink-50/40">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-ink-900">{b.bookingRef}</p>
                    <p className="text-xs text-ink-400">{b.appointmentDate} · {b.startTime}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink-900">{b.customerName}</p>
                    <p className="text-xs text-ink-400">{b.vehicleSummary}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-600">{b.services.join(", ")}</td>
                  <td className="px-4 py-3">
                    <select
                      value={b.employeeId ?? ""}
                      onChange={(e) =>
                        call(`/api/bookings/${b.id}`, {
                          method: "PATCH",
                          body: { action: "ASSIGN_EMPLOYEE", employeeId: e.target.value || null },
                          success: "Staff assigned",
                        })
                      }
                      className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {employees.map((em) => <option key={em.id} value={em.id}>{em.name}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink-900 whitespace-nowrap">{formatLkr(b.totalLkr)}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3">
                    <select
                      value={b.status}
                      onChange={(e) =>
                        call(`/api/bookings/${b.id}`, {
                          method: "PATCH",
                          body: { action: "STATUS", status: e.target.value },
                          success: "Status updated",
                        })
                      }
                      className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs font-medium"
                    >
                      {["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"].map((s) => (
                        <option key={s} value={s}>{s.replace("_", " ")}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4">
          <Pagination page={pg.page} pageCount={pg.pageCount} onChange={pg.setPage} />
        </div>
      </Card>

      {blockedSlots.length > 0 && (
        <Card>
          <CardHeader title="Blocked unavailable slots" />
          <CardBody className="space-y-2">
            {blockedSlots.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-2.5 text-sm">
                <span>
                  <strong>{s.date}</strong> · {s.startTime} – {s.endTime} {s.reason && <span className="text-ink-400">({s.reason})</span>}
                </span>
                <button
                  onClick={() => call("/api/partner/blocked-slots", { method: "DELETE", body: { id: s.id }, success: "Slot unblocked" })}
                  className="cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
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
          <Field label="Date" className="sm:col-span-2"><Input type="date" value={blockForm.date} onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })} /></Field>
          <Field label="Start time"><Input type="time" value={blockForm.startTime} onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })} /></Field>
          <Field label="End time"><Input type="time" value={blockForm.endTime} onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })} /></Field>
          <Field label="Reason" className="sm:col-span-2"><Input value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} /></Field>
        </div>
      </Modal>
    </div>
  );
}
