"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronDown, Globe, LayoutDashboard, LogOut, Menu, Moon, Store, Sun, User, X, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar } from "@/components/ui/card";
import { usePrefs, type Lang } from "@/components/providers/app-prefs";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";

const NAV = [
  { href: "/explore", key: "explore" as const },
  { href: "/services", key: "services" as const },
  { href: "/#offers", key: "offers" as const },
  { href: "/#how-it-works", key: "howItWorks" as const },
  { href: "/partner", key: "forBusiness" as const },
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
    <header className="pointer-events-none fixed inset-x-0 top-2.5 z-50 px-2.5 sm:top-4 sm:px-6">
      <div
        className={cn(
          "pointer-events-auto mx-auto flex h-13 max-w-6xl items-center justify-between gap-2 rounded-full border px-3 transition-all duration-300 sm:h-16 sm:gap-4 sm:px-6 backdrop-blur-2xl backdrop-saturate-150",
          solid
            ? dark
              ? "border-white/15 bg-ink-900/55 text-white shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]"
              : "border-white/70 bg-white/45 text-ink-900 shadow-[0_8px_32px_rgba(10,16,32,0.12),inset_0_1px_0_rgba(255,255,255,0.85)]"
            : "border-white/25 bg-white/10 text-white shadow-[0_8px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.35)]"
        )}
      >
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
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className={cn("flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-semibold backdrop-blur", solid && !dark ? "border-ink-200/70 bg-white/50 text-ink-700" : "border-white/20 bg-white/10 text-white")}>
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
              "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition sm:h-9 sm:w-9",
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
                    "flex cursor-pointer items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition",
                    solid ? "border-ink-200 bg-white hover:shadow-card" : "border-white/20 bg-white/10 text-white"
                  )}
                >
                  <Avatar name={session.name} size={32} />
                  <span className="hidden max-w-[120px] truncate text-sm font-medium sm:block">{session.name.split(" ")[0]}</span>
                  <ChevronDown className="h-4 w-4 opacity-60" />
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
            variant={solid ? "ghost" : "glass"}
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink-950/60" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <Logo />
                <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-ink-800 hover:bg-ink-50">
                    {t[n.key]}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2">
                {session ? (
                  <>
                    <Link href={dashboardHref(session.role)} className={buttonVariants({ variant: "primary" })}>Go to dashboard</Link>
                    <Button variant="outline" onClick={logout}>Sign out</Button>
                  </>
                ) : (
                  <>
                    <Link href="/register" className={buttonVariants({ variant: "primary" })}>Create account</Link>
                    <Link href="/login" className={buttonVariants({ variant: "outline" })}>Sign in</Link>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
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
