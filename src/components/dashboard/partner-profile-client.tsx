"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input, Switch, Textarea } from "@/components/ui/input";
import { SHOP_FACILITIES } from "@/lib/constants";
import { useApi } from "@/lib/use-api";

export function PartnerProfileClient({
  shop,
  images,
}: {
  shop: {
    name: string;
    description: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    coverImageUrl: string;
    bayCount: number;
    isVisible: boolean;
    facilities: string[];
  };
  images: { id: string; url: string }[];
}) {
  const { call, loading } = useApi();
  const [form, setForm] = useState(shop);
  const [newImg, setNewImg] = useState("");

  function toggleFacility(f: string) {
    setForm((p) => ({
      ...p,
      facilities: p.facilities.includes(f) ? p.facilities.filter((x) => x !== f) : [...p.facilities, f],
    }));
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Business profile"
          action={
            <div className="flex items-center gap-2 text-xs font-medium text-ink-600">
              Visible on marketplace <Switch checked={form.isVisible} onChange={(v) => setForm({ ...form, isVisible: v })} />
            </div>
          }
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Shop name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="City"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Email"><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Address" className="sm:col-span-2"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <Field label="Cover image URL"><Input value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} /></Field>
            <Field label="Number of wash bays"><Input type="number" min={1} max={20} value={form.bayCount} onChange={(e) => setForm({ ...form, bayCount: Number(e.target.value) })} /></Field>
          </div>
          <Field label="Description"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div>
            <p className="mb-2 text-sm font-medium text-ink-700">Facilities</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SHOP_FACILITIES.map((f) => (
                <Checkbox key={f} checked={form.facilities.includes(f)} onChange={() => toggleFacility(f)} label={<span className="text-xs">{f}</span>} />
              ))}
            </div>
          </div>
          <Button loading={loading} onClick={() => call("/api/partner/shop", { method: "PATCH", body: form, success: "Shop profile updated" })}>
            Save changes
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Photo gallery" description="Showcase your bays, equipment and finished vehicles" />
        <CardBody className="space-y-4">
          <div className="flex gap-2">
            <Input value={newImg} onChange={(e) => setNewImg(e.target.value)} placeholder="Paste image URL (e.g. /images/services/premium-wash.jpg)" />
            <Button
              variant="outline"
              onClick={async () => {
                if (!newImg.trim()) return;
                const r = await call("/api/partner/shop", { method: "POST", body: { url: newImg.trim() }, success: "Image added" });
                if (r.ok) setNewImg("");
              }}
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((img) => (
              <div key={img.id} className="group relative overflow-hidden rounded-xl border border-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="Gallery" className="aspect-[4/3] w-full object-cover" />
                <button
                  onClick={() => call("/api/partner/shop", { method: "DELETE", body: { imageId: img.id }, success: "Image removed" })}
                  className="absolute right-2 top-2 cursor-pointer rounded-lg bg-red-600 p-1.5 text-white opacity-90 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
