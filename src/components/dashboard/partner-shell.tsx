"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { Avatar } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { NavItem } from "./shell";

export function PartnerShell({
  shopName,
  shopSlug,
  userName,
  userEmail,
  primaryNav,
  secondaryNav,
  children,
}: {
  shopName: string;
  shopSlug?: string;
  userName: string;
  userEmail: string;
  primaryNav: NavItem[];
  secondaryNav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-ink-50/70 dark:bg-[#060a14]">
      {/* Clean top bar */}
      <header className="sticky top-0 z-30 border-b border-ink-100/90 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#080d1a]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo className="shrink-0" />
            <span className="hidden h-5 w-px bg-ink-200 dark:bg-white/15 sm:block" aria-hidden="true" />
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{shopName}</p>
            </div>
            <span className="hidden rounded-full bg-aqua-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-aqua-700 dark:text-aqua-300 md:inline-block">
              Partner
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {shopSlug && (
              <Link
                href={`/shops/${shopSlug}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3.5 text-xs font-semibold text-ink-700 transition hover:border-aqua-500 hover:text-aqua-700 dark:border-white/15 dark:bg-white/5 dark:text-ink-200 dark:hover:border-aqua-400 dark:hover:text-aqua-300"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Public page</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open partner menu"
              className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-ink-200 bg-white pl-1 pr-2.5 text-xs font-semibold text-ink-700 transition hover:border-ink-300 hover:bg-ink-50 dark:border-white/15 dark:bg-white/5 dark:text-ink-200 dark:hover:bg-white/10"
            >
              <Avatar name={userName} size={28} />
              <Menu className="h-4 w-4 text-ink-500 dark:text-ink-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-6xl px-4 py-5 pb-28 sm:px-6 sm:py-8 sm:pb-32">
        <div className="mb-4 flex items-center justify-between gap-2 sm:hidden">
          <p className="truncate font-display text-lg font-bold text-ink-900 dark:text-white">{shopName}</p>
          <span className="shrink-0 rounded-full bg-aqua-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-aqua-700 dark:text-aqua-300">
            Partner
          </span>
        </div>
        {children}
      </main>

      {/* Floating bottom navigation bar (4 main items) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:bottom-5">
        <nav
          aria-label="Partner navigation"
          className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full border border-white/60 bg-white/85 p-1.5 shadow-[0_18px_48px_-14px_rgba(10,16,32,0.28),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/15 dark:bg-[#0d1424]/88 dark:shadow-[0_22px_56px_-12px_rgba(0,0,0,0.75)]"
        >
          {primaryNav.map((item) => {
            const active =
              item.href === "/partner/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-2 text-[11px] font-semibold transition-colors",
                  active
                    ? "text-ink-950 dark:text-ink-950"
                    : "text-ink-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="partner-bottom-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-aqua-400 shadow-[0_6px_20px_-6px_rgba(34,211,238,0.65)]"
                  />
                )}
                <DynamicIcon name={item.icon} className="relative z-10 h-4.5 w-4.5 shrink-0" />
                <span className="relative z-10 truncate leading-tight">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* More / Account slide-over sheet */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative flex h-full w-full max-w-xs flex-col border-l border-ink-100 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#0b1220]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-400">
                  Partner Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close partner menu"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink-100 text-ink-600 transition hover:bg-ink-200 dark:bg-white/10 dark:text-ink-200 dark:hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/70 p-3.5 dark:border-white/10 dark:bg-white/5">
                <Avatar name={userName} size={42} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink-900 dark:text-white">{userName}</p>
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{userEmail}</p>
                </div>
              </div>

              <div className="mt-5 space-y-1">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                  More tools
                </p>
                {secondaryNav.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition",
                        active
                          ? "bg-aqua-400/15 text-aqua-700 dark:text-aqua-300"
                          : "text-ink-700 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/10"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <DynamicIcon name={item.icon} className="h-4 w-4 opacity-80" />
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 opacity-40" />
                    </Link>
                  );
                })}
                <Link
                  href="/explore"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <ExternalLink className="h-4 w-4 opacity-80" />
                    Browse marketplace
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-40" />
                </Link>
              </div>

              <div className="mt-auto pt-4">
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink-200 px-4 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-50 dark:border-white/15 dark:text-ink-200 dark:hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
