"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/overlay";
import { DEFAULT_OPENING_HOURS, SHOP_FACILITIES, SRI_LANKA_CITIES } from "@/lib/constants";

export function PartnerRegisterClient({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    businessName: "",
    businessRegNo: "",
    nicNumber: "",
    city: "Colombo",
    address: "",
    latitude: "6.9271",
    longitude: "79.8612",
    description: "",
    bayCount: "2",
    coverImageUrl: "/images/shops/shinelab-colombo.jpg",
    facilities: ["Card & QR Payments", "Covered Parking"] as string[],
  });
  const [services, setServices] = useState([
    { name: "Full Wash & Vacuum", categoryId: categories[0]?.id ?? "", priceLkr: "2500", durationMinutes: "60" },
  ]);

  function toggleFacility(f: string) {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter((x) => x !== f) : [...prev.facilities, f],
    }));
  }

  async function submit() {
    setLoading(true);
    const res = await fetch("/api/partner/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        bayCount: Number(form.bayCount),
        openingHours: DEFAULT_OPENING_HOURS,
        galleryUrls: [],
        services: services.map((s) => ({
          ...s,
          priceLkr: Number(s.priceLkr),
          durationMinutes: Number(s.durationMinutes),
        })),
      }),
    });
    const d = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Could not submit application", description: d.error, tone: "error" });
      return;
    }
    toast({ title: "Application submitted!", description: "Your shop is pending admin verification." });
    router.push("/partner/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink-50/60 pb-20">
      <header className="border-b border-ink-100 bg-white">
        <div className="container-page flex h-[72px] items-center justify-between">
          <Logo />
          <Link href="/login" className="text-sm font-semibold text-ink-600 hover:text-ink-900">Already a partner? Sign in</Link>
        </div>
      </header>

      <div className="container-page max-w-3xl pt-10">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-aqua-600">Step {step} of 3</p>
        <h1 className="font-display text-3xl font-bold text-ink-900">Register your car wash business</h1>
        <p className="mt-1 text-sm text-ink-500">Applications are reviewed by our team before going live on the marketplace.</p>

        <div className="mt-8 rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Owner full name" required><Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Dilan Perera" /></Field>
              <Field label="Business email" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="hello@yourwash.lk" /></Field>
              <Field label="Phone number" required><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0771234567" /></Field>
              <Field label="Account password" required hint="Min 8 chars, uppercase & number"><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
              <Field label="Business registration no." required><Input value={form.businessRegNo} onChange={(e) => setForm({ ...form, businessRegNo: e.target.value })} placeholder="PV 00234567" /></Field>
              <Field label="Owner NIC (optional)"><Input value={form.nicNumber} onChange={(e) => setForm({ ...form, nicNumber: e.target.value })} placeholder="199012345678" /></Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Business / shop name" required><Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="Colombo Shine Studio" /></Field>
                <Field label="City" required>
                  <Select value={form.city} onChange={(e) => {
                    const c = SRI_LANKA_CITIES.find((x) => x.name === e.target.value);
                    setForm({ ...form, city: e.target.value, latitude: String(c?.lat ?? 6.9271), longitude: String(c?.lng ?? 79.8612) });
                  }}>
                    {SRI_LANKA_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </Select>
                </Field>
              </div>
              <Field label="Full street address" required><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="123 Galle Road, Colombo 03" /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Latitude"><Input value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} /></Field>
                <Field label="Longitude"><Input value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} /></Field>
                <Field label="Number of wash bays"><Input type="number" min={1} max={20} value={form.bayCount} onChange={(e) => setForm({ ...form, bayCount: e.target.value })} /></Field>
              </div>
              <Field label="About your shop" required hint="Minimum 30 characters">
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your wash bays, team experience and what makes your shop stand out…" />
              </Field>
              <div>
                <p className="mb-2 text-sm font-medium text-ink-700">Facilities</p>
                <div className="grid grid-cols-2 gap-2">
                  {SHOP_FACILITIES.map((f) => (
                    <Checkbox key={f} checked={form.facilities.includes(f)} onChange={() => toggleFacility(f)} label={<span className="text-xs">{f}</span>} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-ink-900">Initial services offered</h3>
                <Button size="sm" variant="outline" onClick={() => setServices([...services, { name: "", categoryId: categories[0]?.id ?? "", priceLkr: "2000", durationMinutes: "45" }])}>
                  <Plus className="h-4 w-4" /> Add service
                </Button>
              </div>
              {services.map((s, idx) => (
                <div key={idx} className="grid gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 sm:grid-cols-2">
                  <Field label="Service name"><Input value={s.name} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} /></Field>
                  <Field label="Category">
                    <Select value={s.categoryId} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, categoryId: e.target.value } : x)))}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Price (LKR)"><Input type="number" value={s.priceLkr} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, priceLkr: e.target.value } : x)))} /></Field>
                  <div className="flex items-end gap-2">
                    <Field label="Duration (min)" className="flex-1"><Input type="number" value={s.durationMinutes} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, durationMinutes: e.target.value } : x)))} /></Field>
                    {services.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => setServices(services.filter((_, i) => i !== idx))}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-ink-100 pt-6">
            <Button variant="outline" disabled={step === 1} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < 3 ? (
              <Button onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="accent" size="lg" loading={loading} onClick={submit}>
                <CheckCircle2 className="h-4 w-4" /> Submit application
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
