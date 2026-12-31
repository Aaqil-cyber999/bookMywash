"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Loader2, Radio, Ticket, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QueueSnapshot {
  date: string;
  serving: { id: string; ticketNumber: string; serviceName: string | null }[];
  waitingCount: number;
  completedToday: number;
  avgMinutes: number;
  tickets: { id: string; ticketNumber: string; seqNumber: number; status: string; serviceName: string | null }[];
}

interface SavedTicket {
  id: string;
  ticketNumber: string;
  date: string;
}

export function LiveQueueCard({
  shopId,
  shopName,
  services,
}: {
  shopId: string;
  shopName: string;
  services: { id: string; name: string }[];
}) {
  const storageKey = `bmw_queue_${shopId}`;
  const [data, setData] = useState<QueueSnapshot | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [kbOpen, setKbOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  const [error, setError] = useState<string | null>(null);
  const [myTicket, setMyTicket] = useState<SavedTicket | null>(null);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    vehicleSummary: "",
    serviceName: services[0]?.name ?? "",
  });

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/queue?shopId=${shopId}`, { cache: "no-store" });
      if (!res.ok) return;
      const json: QueueSnapshot = await res.json();
      setData(json);
    } catch {
      // Ignore transient poll error
    }
  }, [shopId]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedTicket;
      if (parsed?.date && data?.date && parsed.date !== data.date) {
        localStorage.removeItem(storageKey);
        setMyTicket(null);
      } else {
        setMyTicket(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey, data?.date]);

  async function takeTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerName.trim()) {
      setError("Please enter your name");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopId,
          customerName: form.customerName.trim(),
          customerPhone: form.customerPhone.trim() || undefined,
          vehicleSummary: form.vehicleSummary.trim() || undefined,
          serviceName: form.serviceName || undefined,
          source: "ONLINE",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not issue ticket");
      } else {
        const saved: SavedTicket = {
          id: json.ticket.id,
          ticketNumber: json.ticket.ticketNumber,
          date: json.ticket.date,
        };
        setMyTicket(saved);
        localStorage.setItem(storageKey, JSON.stringify(saved));
        setOpen(false);
        setForm({
          customerName: "",
          customerPhone: "",
          vehicleSummary: "",
          serviceName: services[0]?.name ?? "",
        });
        await load();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const liveTicket = myTicket
    ? data?.tickets.find((t) => t.id === myTicket.id)
    : undefined;
  const waitingList = data?.tickets.filter((t) => t.status === "WAITING") ?? [];
  const position =
    liveTicket && liveTicket.status === "WAITING"
      ? waitingList.findIndex((t) => t.id === liveTicket.id) + 1
      : 0;
  const estWait = (data?.waitingCount ?? 0) * (data?.avgMinutes ?? 20);

  return (
    <section
      id="live-queue"
      className="overflow-hidden rounded-3xl border border-ink-100 bg-ink-950 p-5 text-white shadow-lift sm:p-6 dark:border-white/15"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <Radio className="h-3 w-3" /> Live Queue
          </div>

          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink-400">
                Now serving
              </p>
              <p className="font-display text-3xl font-bold tracking-tight text-aqua-400">
                {data?.serving?.[0]?.ticketNumber ?? "Ready now"}
              </p>
            </div>
            <div className="flex items-center gap-4 pb-1 text-xs text-ink-300">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-aqua-300" />
                <strong className="text-white">{data?.waitingCount ?? 0}</strong> waiting
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-aqua-300" />
                {estWait > 0 ? `~${estWait} min wait` : "No wait"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          {myTicket ? (
            <div className="flex items-center gap-3 rounded-2xl border border-aqua-400/35 bg-aqua-400/10 px-4 py-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-aqua-300">
                  Your ticket
                </p>
                <p className="font-display text-xl font-bold text-white">
                  {myTicket.ticketNumber}
                </p>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div className="text-xs">
                <p
                  className={cn(
                    "font-bold",
                    liveTicket?.status === "IN_PROGRESS"
                      ? "text-emerald-300"
                      : "text-amber-300"
                  )}
                >
                  {liveTicket?.status === "IN_PROGRESS"
                    ? "Washing now!"
                    : position > 0
                      ? `#${position} in queue`
                      : "Done / check bay"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem(storageKey);
                    setMyTicket(null);
                  }}
                  className="mt-0.5 cursor-pointer text-[10px] text-ink-300 underline hover:text-white"
                >
                  New ticket
                </button>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => setOpen(true)}
              className="rounded-full bg-aqua-400 px-5 font-bold text-ink-950 hover:bg-aqua-300"
            >
              <Ticket className="h-4 w-4" /> Take queue ticket
            </Button>
          )}
        </div>
      </div>

      {/* Portal modal anchored near top on mobile so the keyboard never covers inputs */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div
                style={{ paddingBottom: "var(--kb-offset, 0px)" }}
                className={cn(
                  "fixed inset-0 z-[9999] flex justify-center overflow-y-auto px-3 pb-4 transition-all duration-200 sm:items-center sm:pt-4",
                  kbOpen ? "items-start pt-5" : "items-end pt-12"
                )}
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    setKbOpen(false);
                    setOpen(false);
                  }}
                  className="fixed inset-0 bg-ink-950/70 backdrop-blur-sm"
                />
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 24, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  onFocusCapture={(e) => {
                    if (
                      e.target instanceof HTMLElement &&
                      ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
                    ) {
                      setKbOpen(true);
                    }
                  }}
                  onBlurCapture={() => {
                    setTimeout(() => {
                      const active = document.activeElement;
                      if (
                        !(active instanceof HTMLElement) ||
                        !["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)
                      ) {
                        setKbOpen(false);
                      }
                    }, 120);
                  }}
                  className="relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-ink-100 bg-white p-5 text-ink-900 shadow-2xl sm:p-6 dark:border-white/15 dark:bg-[#0d1424] dark:text-white"
                >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold">Take a queue ticket</h3>
                  <p className="text-xs text-ink-400">{shopName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-white/10 dark:text-ink-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={takeTicket} className="space-y-3.5">
                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </p>
                )}
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">
                    Your name *
                  </label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="e.g. Kasun Perera"
                    className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-base text-ink-900 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-white/5 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">
                    Phone (optional)
                  </label>
                  <input
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="07X XXX XXXX"
                    className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-base text-ink-900 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-white/5 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">
                    Vehicle model (optional)
                  </label>
                  <input
                    value={form.vehicleSummary}
                    onChange={(e) => setForm({ ...form, vehicleSummary: e.target.value })}
                    placeholder="e.g. Aqua / Civic / Vezel"
                    className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3.5 text-base text-ink-900 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-white/5 dark:text-white"
                  />
                </div>
                {services.length > 0 && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-600 dark:text-ink-300">
                      Wash service
                    </label>
                    <select
                      value={form.serviceName}
                      onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                      className="h-11 w-full rounded-xl border border-ink-200 bg-white px-3 text-base text-ink-900 focus:border-aqua-500 focus:outline-none sm:text-sm dark:border-white/15 dark:bg-ink-900 dark:text-white"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 h-11 w-full rounded-full bg-aqua-400 font-bold text-ink-950 hover:bg-aqua-300"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Issuing ticket...
                    </>
                  ) : (
                    <>
                      <Ticket className="h-4 w-4" /> Get my queue number
                    </>
                  )}
                </Button>
                </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
