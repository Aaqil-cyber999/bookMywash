"use client";

import { useState } from "react";
import { Car, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/overlay";
import { VEHICLE_TYPES } from "@/lib/constants";
import { useApi } from "@/lib/use-api";

export function VehiclesClient({
  vehicles,
}: {
  vehicles: { id: string; type: string; make: string; model: string; year: number | null; plateNumber: string; color: string | null }[];
}) {
  const { call, loading } = useApi();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "CAR", make: "", model: "", year: "2020", plateNumber: "", color: "" });

  async function add() {
    const r = await call("/api/vehicles", {
      method: "POST",
      body: { ...form, year: form.year ? Number(form.year) : null },
      success: "Vehicle added",
    });
    if (r.ok) {
      setOpen(false);
      setForm({ type: "CAR", make: "", model: "", year: "2020", plateNumber: "", color: "" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add vehicle</Button>
      </div>
      {vehicles.length === 0 ? (
        <Card><EmptyState icon={<Car className="h-6 w-6" />} title="No vehicles saved" description="Save your vehicles for faster bookings." /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <Card key={v.id} className="flex items-start justify-between p-5">
              <div>
                <span className="rounded-full bg-aqua-400/15 px-2.5 py-0.5 text-[11px] font-bold text-aqua-700">{v.type}</span>
                <h3 className="mt-2 text-base font-bold text-ink-900">{v.make} {v.model}</h3>
                <p className="font-mono text-sm text-ink-500">{v.plateNumber}</p>
                <p className="mt-1 text-xs text-ink-400">{[v.year, v.color].filter(Boolean).join(" · ")}</p>
              </div>
              <button
                onClick={() => call(`/api/vehicles/${v.id}`, { method: "DELETE", success: "Vehicle removed" })}
                className="cursor-pointer rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Delete vehicle"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a vehicle"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={add} loading={loading}>Save vehicle</Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type" required>
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {VEHICLE_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </Select>
          </Field>
          <Field label="Plate number" required>
            <Input value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value.toUpperCase() })} placeholder="WP CAB-4512" />
          </Field>
          <Field label="Make" required><Input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="Toyota" /></Field>
          <Field label="Model" required><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="Aqua" /></Field>
          <Field label="Year"><Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2020" /></Field>
          <Field label="Color"><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="Pearl White" /></Field>
        </div>
      </Modal>
    </div>
  );
}
