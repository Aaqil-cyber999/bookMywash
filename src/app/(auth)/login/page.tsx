"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, ShieldCheck, Store, User } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/overlay";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next");
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e?: React.FormEvent, override?: { email: string; password: string }) {
    e?.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(override ?? { email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      toast({ title: "Sign in failed", description: data.error ?? "Check your credentials", tone: "error" });
      return;
    }
    toast({ title: `Welcome back, ${data.user.name.split(" ")[0]}!` });
    const role = data.user.role;
    const dest =
      next && next.startsWith("/")
        ? next
        : role === "SUPER_ADMIN"
          ? "/admin"
          : role === "SHOP_OWNER"
            ? "/partner/dashboard"
            : "/account";
    router.push(dest);
    router.refresh();
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink-radial p-12 text-white lg:flex">
        <Logo dark />
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight">
            Your ride deserves a <span className="text-gradient">fresh start.</span>
          </h1>
          <p className="mt-4 max-w-md text-ink-300">
            Book Sri Lanka&apos;s top car washes and detailing studios in seconds, track your loyalty rewards, or manage your wash business.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/services/premium-wash.jpg" alt="Premium wash" className="aspect-[16/9] w-full object-cover opacity-80" />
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
          <h2 className="font-display text-2xl font-bold text-ink-900">Sign in to BookMyWash</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-electric-500 hover:underline">Create one free</Link>
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label="Email address" required>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.lk" required />
            </Field>
            <Field label="Password" required>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </Field>
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>

          <div className="mt-8 rounded-2xl border border-ink-100 bg-ink-50/70 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">Quick demo sign-in</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                { label: "Customer", email: "customer@bookmywash.lk", pass: "Customer@123", Icon: User },
                { label: "Shop Owner", email: "owner@bookmywash.lk", pass: "Owner@123", Icon: Store },
                { label: "Admin", email: "admin@bookmywash.lk", pass: "Admin@123", Icon: ShieldCheck },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  disabled={loading}
                  onClick={() => submit(undefined, { email: d.email, password: d.pass })}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-xs font-semibold text-ink-800 transition hover:border-aqua-500 hover:text-aqua-700"
                >
                  <d.Icon className="h-4 w-4" />
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
