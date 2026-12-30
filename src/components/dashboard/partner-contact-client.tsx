"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle, MessageSquare, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/overlay";

const DISPLAY_PHONE = "077 956 026";
const TEL_PHONE = "077956026";
const WA_NUMBER = "9477956026";

export function PartnerContactClient() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", shopName: "", city: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const waText = encodeURIComponent(
    form.shopName
      ? `Hi BookMyWash! I want to register my car wash shop.\nShop: ${form.shopName}\nOwner: ${form.name || "-"}\nCity: ${form.city || "-"}\nPhone: ${form.phone || "-"}\n${form.message}`
      : "Hi BookMyWash! I'd like to register my car wash shop as a partner."
  );
  const waHref = `https://wa.me/${WA_NUMBER}?text=${waText}`;

  async function submitCallback(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast({ title: "Please enter your name and phone", tone: "error" });
      return;
    }
    setLoading(true);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        email: `${form.phone.replace(/\D/g, "")}@partner.bookmywash.lk`,
        subject: `Partner registration: ${form.shopName || form.name}`,
        message: `Shop: ${form.shopName || "N/A"}\nCity: ${form.city || "N/A"}\nPhone: ${form.phone}\nNotes: ${form.message || "Requesting callback"}`,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Could not send request", description: "Please tap WhatsApp or Call instead.", tone: "error" });
      return;
    }
    toast({ title: "Request received!", description: `We'll contact you shortly on ${form.phone}.` });
  }

  return (
    <div className="min-h-screen bg-ink-50/60 pb-20">
      <header className="border-b border-ink-100 bg-white">
        <div className="container-page flex h-[72px] items-center justify-between">
          <Logo />
          <Link href="/partner" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </header>

      <div className="container-page max-w-5xl pt-12">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Direct Partner Onboarding
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Register your shop with us
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-500 sm:text-base">
            We onboard every car wash personally so your photos, services and pricing look great from day one. Reach us directly on WhatsApp, phone or SMS.
          </p>
        </div>

        {/* Direct Contact Action Cards */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col items-center rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 text-center transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lift"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md transition group-hover:scale-105">
              <MessageCircle className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-ink-900">WhatsApp</h2>
            <p className="mt-1 text-sm font-semibold text-emerald-700">{DISPLAY_PHONE}</p>
            <span className="mt-3 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white">
              Chat now →
            </span>
          </a>

          <a
            href={`tel:${TEL_PHONE}`}
            className="group flex flex-col items-center rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:-translate-y-1 hover:border-aqua-400 hover:shadow-lift"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-900 text-aqua-400 shadow-md transition group-hover:scale-105">
              <Phone className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-ink-900">Call directly</h2>
            <p className="mt-1 text-sm font-semibold text-ink-700">{DISPLAY_PHONE}</p>
            <span className="mt-3 rounded-full bg-ink-900 px-4 py-1.5 text-xs font-semibold text-white">
              Tap to call
            </span>
          </a>

          <a
            href={`sms:${TEL_PHONE}`}
            className="group flex flex-col items-center rounded-3xl border border-ink-100 bg-white p-6 text-center shadow-card transition hover:-translate-y-1 hover:border-electric-400 hover:shadow-lift"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500 text-white shadow-md transition group-hover:scale-105">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-ink-900">Send SMS</h2>
            <p className="mt-1 text-sm font-semibold text-ink-700">{DISPLAY_PHONE}</p>
            <span className="mt-3 rounded-full bg-electric-500 px-4 py-1.5 text-xs font-semibold text-white">
              Text message
            </span>
          </a>
        </div>

        {/* Send details form -> WhatsApp or callback */}
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <form onSubmit={submitCallback} className="space-y-4 rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink-900">Send your shop details</h2>
            <p className="text-sm text-ink-500">Fill this in to request a callback, or send it straight to our WhatsApp.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Your name" required>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dilan Perera" required />
              </Field>
              <Field label="Your phone / WhatsApp" required>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="077 123 4567" required />
              </Field>
              <Field label="Shop / business name">
                <Input value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} placeholder="Colombo Shine Studio" />
              </Field>
              <Field label="City / area">
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Colombo, Nugegoda, Kandy…" />
              </Field>
            </div>
            <Field label="Services & notes (optional)">
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your bays, wash services and opening hours…" />
            </Field>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> Send on WhatsApp
              </a>
              <Button type="submit" variant="primary" loading={loading}>
                <CheckCircle2 className="h-4 w-4" /> Request a callback
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="rounded-3xl border border-ink-100 bg-ink-radial p-6 text-white">
              <h3 className="font-display text-lg font-bold">What happens next?</h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-200">
                <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" /> Quick chat or call to confirm your location and services.</li>
                <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" /> We set up your shop profile, LKR prices and photos.</li>
                <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" /> You receive your partner dashboard login and start taking bookings.</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-ink-100 bg-white p-6 text-sm text-ink-600">
              <p className="flex items-center gap-2 font-semibold text-ink-900">
                <Mail className="h-4 w-4 text-aqua-600" /> Prefer email?
              </p>
              <a href="mailto:support@bookmywash.lk" className="mt-1 inline-block text-electric-500 hover:underline">
                support@bookmywash.lk
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
