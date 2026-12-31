"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { usePrefs } from "@/components/providers/app-prefs";
import { useToast } from "@/components/ui/overlay";

export default function SupportPage() {
  const { toast } = useToast();
  const { t } = usePrefs();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      toast({ title: "Could not send message", description: d.error, tone: "error" });
      return;
    }
    toast({ title: "Support request sent", description: "Our team in Colombo will reply within 24 hours." });
    setForm({ name: "", email: "", subject: "", message: "" });
  }

  return (
    <div className="container-page py-12">
      <BackButton fallbackHref="/" className="mb-6" />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-aqua-600">{t.helpCentre}</p>
          <h1 className="font-display text-3xl font-bold text-ink-900">{t.helpTitle}</h1>
          <p className="mt-3 text-ink-500">{t.helpSub}</p>

          <div className="mt-8 space-y-4 text-sm text-ink-700">
            <p className="flex items-center gap-3"><Phone className="h-5 w-5 text-aqua-600" /> +94 11 777 9274 (8am – 8pm daily)</p>
            <p className="flex items-center gap-3"><Mail className="h-5 w-5 text-aqua-600" /> support@bookmywash.lk</p>
            <p className="flex items-center gap-3"><MapPin className="h-5 w-5 text-aqua-600" /> Level 12, World Trade Center, Colombo 01</p>
          </div>

          <div id="policies" className="mt-10 rounded-3xl border border-ink-100 bg-ink-50/70 p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
              <ShieldCheck className="h-5 w-5 text-aqua-600" /> Cancellation &amp; Refund Policy
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-600">
              <li>Free cancellation or rescheduling up to <strong>2 hours</strong> before your appointment.</li>
              <li>Card payments cancelled within the policy window are refunded automatically.</li>
              <li>No-shows may forfeit any promotional discount applied to the booking.</li>
            </ul>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-display text-xl font-bold text-ink-900">{t.sendMessageTitle}</h2>
          <Field label="Your name" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Email address" required>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <Field label="Subject" required>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
          </Field>
          <Field label="Message" required>
            <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </Field>
          <Button type="submit" size="lg" loading={loading}>{t.sendMessage}</Button>
        </form>
      </div>
    </div>
  );
}
