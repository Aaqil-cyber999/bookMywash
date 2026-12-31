"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/overlay";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", referralCode: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Registration failed", description: data.error, tone: "error" });
      return;
    }
    toast({ title: "Account created!", description: "Welcome to BookMyWash." });
    router.push("/account");
    router.refresh();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-radial p-12 text-white lg:flex">
        <Logo dark />
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Join thousands of <span className="text-gradient">Sri Lankan drivers.</span>
          </h1>
          <p className="mt-4 max-w-md text-ink-300">
            Save your vehicles, rebook favourite shops in one tap, and earn loyalty points on every wash.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/services/full-detailing.jpg" alt="Detailing" className="aspect-[16/9] w-full object-cover opacity-80" />
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
            className="mb-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-ink-300 hover:bg-ink-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="font-display text-2xl font-bold text-ink-900">Create your free account</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-electric-500 hover:underline">Sign in</Link>
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label="Full name" required>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Amaya Wijesekara" required />
            </Field>
            <Field label="Email address" required>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="amaya@example.lk" required />
            </Field>
            <Field label="Phone number" required hint="Sri Lankan mobile e.g. 0771234567">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0771234567" required />
            </Field>
            <Field label="Password" required hint="Min 8 chars, include an uppercase letter & number">
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required />
            </Field>
            <Field label="Referral code (optional)">
              <Input value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} placeholder="e.g. AMAYA1000" />
            </Field>
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-ink-400">
            Own a car wash?{" "}
            <Link href="/partner/register" className="font-semibold text-aqua-600 hover:underline">
              Register as a partner
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
