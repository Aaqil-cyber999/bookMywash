"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { Avatar } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

export function DashboardShell({
  title,
  roleLabel,
  userName,
  userEmail,
  dark = false,
  nav,
  children,
}: {
  title: string;
  roleLabel: string;
  userName: string;
  userEmail: string;
  dark?: boolean;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const sidebar = (
    <div className={cn("flex h-full flex-col", dark ? "bg-ink-950 text-white" : "border-r border-ink-100 bg-white text-ink-900")}>
      <div className="flex h-[72px] items-center justify-between px-6">
        <Logo dark={dark} />
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-4 pb-2">
        <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", dark ? "bg-aqua-400/15 text-aqua-300" : "bg-ink-100 text-ink-600")}>
          {roleLabel}
        </span>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? dark
                    ? "bg-aqua-400 text-ink-950"
                    : "bg-ink-900 text-white"
                  : dark
                    ? "text-ink-300 hover:bg-white/10 hover:text-white"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
              )}
            >
              <DynamicIcon name={item.icon} className="h-4.5 w-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className={cn("border-t p-4", dark ? "border-white/10" : "border-ink-100")}>
        <div className="mb-3 flex items-center gap-3">
          <Avatar name={userName} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{userName}</p>
            <p className={cn("truncate text-xs", dark ? "text-ink-400" : "text-ink-400")}>{userEmail}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className={cn(
            "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition",
            dark ? "border-white/15 text-ink-200 hover:bg-white/10" : "border-ink-200 text-ink-700 hover:bg-ink-50"
          )}
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ink-50/60">
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} />
          <div className="relative h-full w-64">{sidebar}</div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-ink-100 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink-600 hover:bg-ink-50 lg:hidden" aria-label="Open sidebar">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-ink-900 sm:text-xl">{title}</h1>
          </div>
          <Link href="/explore" className="text-xs font-semibold text-electric-500 hover:underline">
            Browse marketplace →
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
