"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, Card } from "@/components/ui/card";
import { Field, Input, Switch } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { useApi } from "@/lib/use-api";

export function PartnerEmployeesClient({
  employees,
}: {
  employees: { id: string; name: string; role: string; phone: string | null; isAvailable: boolean; bookingCount: number }[];
}) {
  const { call, loading } = useApi();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "Wash Technician", phone: "" });

  async function add() {
    const r = await call("/api/partner/employees", {
      method: "POST",
      body: { ...form, serviceIds: [], workingHours: {}, isAvailable: true },
      success: "Employee added",
    });
    if (r.ok) {
      setOpen(false);
      setForm({ name: "", role: "Wash Technician", phone: "" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add employee</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {employees.map((e) => (
          <Card key={e.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar name={e.name} size={44} />
                <div>
                  <h3 className="text-sm font-bold text-ink-900">{e.name}</h3>
                  <p className="text-xs text-ink-400">{e.role}</p>
                </div>
              </div>
              <button
                onClick={() => call(`/api/partner/employees/${e.id}`, { method: "DELETE", success: "Employee removed" })}
                className="cursor-pointer rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-xs">
              <span className="text-ink-500">{e.bookingCount} assigned jobs</span>
              <div className="flex items-center gap-2">
                <span className="text-ink-500">Available</span>
                <Switch
                  checked={e.isAvailable}
                  onChange={(v) => call(`/api/partner/employees/${e.id}`, { method: "PATCH", body: { isAvailable: v }, success: "Availability updated" })}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add team member"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={add} loading={loading}>Save employee</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Role" required><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></Field>
          <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0771234567" /></Field>
        </div>
      </Modal>
    </div>
  );
}
