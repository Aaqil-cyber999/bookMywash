"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, ChevronRight, Compass, Globe, Handshake, LayoutDashboard, LogOut, Menu, Moon, Sparkles, Store, Sun, Tag, User, X, ShieldCheck, Zap } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar } from "@/components/ui/card";
import { usePrefs, type Lang } from "@/components/providers/app-prefs";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";

const NAV = [
  { href: "/explore", key: "explore" as const, Icon: Compass },
  { href: "/services", key: "services" as const, Icon: Sparkles },
  { href: "/#offers", key: "offers" as const, Icon: Tag },
  { href: "/#how-it-works", key: "howItWorks" as const, Icon: Zap },
  { href: "/partner", key: "forBusiness" as const, Icon: Handshake },
];

export function dashboardHref(role: string) {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "SHOP_OWNER") return "/partner/dashboard";
  return "/account";
}

export function HeaderClient({
  session,
  transparent,
  unread,
}: {
  session: SessionPayload | null;
  transparent: boolean;
  unread: number;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t, dark, toggleDark } = usePrefs();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const solid = !transparent || scrolled;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-2.5 z-50 px-2.5 sm:top-4 sm:px-6">
        <div
          className={cn(
            "pointer-events-auto relative mx-auto flex h-13 max-w-6xl items-center justify-between gap-2 overflow-visible rounded-full border px-3 transition-all duration-300 sm:h-16 sm:gap-4 sm:px-6 backdrop-blur-2xl backdrop-saturate-150",
            solid
              ? dark
                ? "border-white/15 bg-ink-900/55 text-white shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]"
                : "border-white/70 bg-white/45 text-ink-900 shadow-[0_8px_32px_rgba(10,16,32,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
              : "border-white/25 bg-white/10 text-white shadow-[0_8px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.35)]"
          )}
        >
          {/* Subtle floating soap bubble accents */}
          <span className="soap-bubble -top-1.5 left-10 h-3 w-3" style={{ animationDelay: "0s" }} />
          <span className="soap-bubble left-20 top-0.5 h-2 w-2" style={{ animationDelay: "0.9s" }} />
          <span className="soap-bubble -bottom-1 right-24 h-2.5 w-2.5" style={{ animationDelay: "1.6s" }} />
          <span className="soap-bubble -top-1 right-16 hidden h-3.5 w-3.5 sm:block" style={{ animationDelay: "0.4s" }} />
          <span className="soap-bubble bottom-0.5 left-1/3 hidden h-2 w-2 md:block" style={{ animationDelay: "2.1s" }} />
          <span className="soap-bubble right-1/3 top-0.5 hidden h-2.5 w-2.5 md:block" style={{ animationDelay: "1.2s" }} />
          <Logo dark={!solid || dark} className="scale-90 sm:scale-100 origin-left" />
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition",
                  solid && !dark ? "text-ink-600 hover:bg-ink-100/80 hover:text-ink-900" : "text-white/80 hover:bg-white/15 hover:text-white",
                  pathname === n.href && (solid && !dark ? "bg-ink-100 text-ink-900" : "bg-white/15 text-white")
                )}
              >
                {t[n.key]}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className={cn("hidden items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-semibold backdrop-blur sm:flex", solid && !dark ? "border-ink-200/70 bg-white/50 text-ink-700" : "border-white/20 bg-white/10 text-white")}>
              <Globe className="h-3.5 w-3.5 opacity-75" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                aria-label="Language"
                className="cursor-pointer bg-transparent text-[11px] font-semibold focus:outline-none"
              >
                <option value="en" className="text-ink-900">EN</option>
                <option value="si" className="text-ink-900">සිං</option>
                <option value="ta" className="text-ink-900">தமி</option>
              </select>
            </div>
            <button
              onClick={toggleDark}
              aria-label="Toggle dark mode"
              className={cn(
                "hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition sm:flex",
                solid && !dark ? "border-ink-200/70 bg-white/50 text-ink-700 hover:bg-white" : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              )}
            >
              {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>
            {session ? (
              <>
                <Link
                  href={session.role === "CUSTOMER" ? "/account/notifications" : dashboardHref(session.role)}
                  className={cn(
                    "relative hidden h-10 w-10 items-center justify-center rounded-xl transition sm:flex",
                    solid ? "text-ink-600 hover:bg-ink-50" : "text-white hover:bg-white/10"
                  )}
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-aqua-400 px-1 text-[10px] font-bold text-ink-950">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen((o) => !o)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-full border p-0.5 transition sm:py-1 sm:pl-1 sm:pr-3",
                      solid && !dark ? "border-ink-200 bg-white hover:shadow-card" : "border-white/25 bg-white/15 text-white"
                    )}
                  >
                    <Avatar name={session.name} size={30} />
                    <span className="hidden max-w-[120px] truncate text-sm font-medium sm:block">{session.name.split(" ")[0]}</span>
                    <ChevronDown className="hidden h-4 w-4 opacity-60 sm:block" />
                  </button>
                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 text-ink-900 shadow-lift"
                      >
                        <div className="px-3 py-2.5">
                          <p className="truncate text-sm font-semibold">{session.name}</p>
                          <p className="truncate text-xs text-ink-400">{session.email}</p>
                        </div>
                        <div className="my-1 h-px bg-ink-100" />
                        <MenuLink href={dashboardHref(session.role)} icon={session.role === "SUPER_ADMIN" ? <ShieldCheck className="h-4 w-4" /> : session.role === "SHOP_OWNER" ? <Store className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}>
                          {session.role === "SUPER_ADMIN" ? "Admin console" : session.role === "SHOP_OWNER" ? "Partner dashboard" : "My dashboard"}
                        </MenuLink>
                        {session.role === "CUSTOMER" && (
                          <>
                            <MenuLink href="/account/bookings" icon={<LayoutDashboard className="h-4 w-4" />}>My bookings</MenuLink>
                            <MenuLink href="/account/profile" icon={<User className="h-4 w-4" />}>Profile settings</MenuLink>
                          </>
                        )}
                        <div className="my-1 h-px bg-ink-100" />
                        <button
                          onClick={logout}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" /> Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(buttonVariants({ variant: solid ? "ghost" : "glass", size: "sm" }), "hidden sm:inline-flex", !solid && "border-transparent bg-transparent")}
                >
                  Sign in
                </Link>
                <Link href="/register" className={cn(buttonVariants({ variant: solid ? "primary" : "accent", size: "sm" }), "hidden sm:inline-flex")}>
                  Get started
                </Link>
              </>
            )}
            <Button
              variant={solid && !dark ? "ghost" : "glass"}
              size="icon"
              className="h-8 w-8 rounded-full lg:hidden sm:h-9 sm:w-9"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="pointer-events-auto fixed inset-0 z-[80] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-ink-950/55 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ type: "spring", damping: 28, stiffness: 340 }}
              className={cn(
                "absolute inset-x-3 top-3 max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl border p-4 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.55)] backdrop-blur-2xl backdrop-saturate-150",
                dark
                  ? "border-white/15 bg-ink-900/82 text-white shadow-[0_28px_80px_-20px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)]"
                  : "border-white/75 bg-white/82 text-ink-900 shadow-[0_28px_80px_-20px_rgba(10,16,32,0.28),inset_0_1px_0_rgba(255,255,255,0.9)]"
              )}
            >
              {/* Header row inside glass sheet */}
              <div className="mb-3 flex items-center justify-between px-1">
                <Logo dark={dark} className="scale-90 origin-left" />
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className={cn(
                    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition active:scale-95",
                    dark ? "border-white/15 bg-white/10 text-white hover:bg-white/20" : "border-ink-200/70 bg-white/70 text-ink-700 hover:bg-white"
                  )}
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Signed-in profile card */}
              {session && (
                <Link
                  href={dashboardHref(session.role)}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "mb-3 flex items-center gap-3 rounded-2xl border p-3 transition",
                    dark ? "border-white/10 bg-white/8 hover:bg-white/12" : "border-ink-100 bg-white/75 hover:bg-white"
                  )}
                >
                  <Avatar name={session.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{session.name}</p>
                    <p className={cn("truncate text-xs", dark ? "text-ink-300" : "text-ink-400")}>{session.email}</p>
                  </div>
                  <span className="rounded-full bg-aqua-400/20 px-2.5 py-1 text-[10px] font-bold text-aqua-600 dark:text-aqua-300">
                    Dashboard
                  </span>
                </Link>
              )}

              {/* Icon-backed navigation cards */}
              <nav className="grid gap-1">
                {NAV.map((n, idx) => {
                  const active = pathname === n.href;
                  const NavIcon = n.Icon;
                  return (
                    <motion.div
                      key={n.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * idx, duration: 0.22 }}
                    >
                      <Link
                        href={n.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-semibold transition active:scale-[0.99]",
                          active
                            ? "bg-aqua-400 text-ink-950 shadow-sm"
                            : dark
                              ? "text-ink-100 hover:bg-white/10"
                              : "text-ink-800 hover:bg-ink-900/5"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex h-9 w-9 items-center justify-center rounded-xl",
                              active
                                ? "bg-ink-950/15 text-ink-950"
                                : dark
                                  ? "bg-white/10 text-aqua-300"
                                  : "bg-ink-900/5 text-aqua-600"
                            )}
                          >
                            <NavIcon className="h-4 w-4" />
                          </span>
                          {t[n.key]}
                        </span>
                        <ChevronRight className="h-4 w-4 opacity-45" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Segmented Language + Theme pills */}
              <div className={cn("mt-3 grid grid-cols-[1fr_auto] gap-2 rounded-2xl border p-2", dark ? "border-white/10 bg-white/6" : "border-ink-200/60 bg-ink-900/[0.03]")}>
                <div className="flex items-center gap-1">
                  {([["en", "EN"], ["si", "සිං"], ["ta", "தமி"]] as const).map(([code, label]) => (
                    <button
                      key={code}
                      onClick={() => setLang(code)}
                      className={cn(
                        "flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold transition",
                        lang === code
                          ? "bg-ink-900 text-white shadow-sm dark:bg-aqua-400 dark:text-ink-950"
                          : dark
                            ? "text-ink-300 hover:bg-white/10"
                            : "text-ink-600 hover:bg-white/70"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={toggleDark}
                  aria-label="Toggle dark mode"
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition active:scale-95",
                    dark ? "border-white/15 bg-white/12 text-amber-300" : "border-ink-200/80 bg-white text-ink-800 shadow-xs"
                  )}
                >
                  {dark ? <><Sun className="h-3.5 w-3.5" /> Light</> : <><Moon className="h-3.5 w-3.5" /> Dark</>}
                </button>
              </div>

              {/* Action buttons */}
              <div className="mt-3 flex gap-2">
                {session ? (
                  <>
                    <Link
                      href={dashboardHref(session.role)}
                      onClick={() => setMobileOpen(false)}
                      className={cn(buttonVariants({ variant: "accent", size: "sm" }), "flex-1 rounded-2xl")}
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Button variant="outline" size="sm" onClick={logout} className="rounded-2xl text-red-600 border-red-200 hover:bg-red-50">
                      <LogOut className="h-4 w-4" /> Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1 rounded-2xl")}
                    >
                      {t.signIn}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className={cn(buttonVariants({ variant: "accent", size: "sm" }), "flex-1 rounded-2xl")}
                    >
                      {t.getStarted}
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-700 hover:bg-ink-50 hover:text-ink-900">
      {icon}
      {children}
    </Link>
  );
}
