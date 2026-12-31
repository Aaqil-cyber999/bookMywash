"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Star, Zap } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { FadeIn, StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { usePrefs } from "@/components/providers/app-prefs";
import { SectionHeading } from "./section-heading";

export function HowItWorksSection() {
  const steps = [
    { step: "01", title: "Discover & compare", desc: "Browse verified car washes near you, inspect real photos, compare LKR pricing and read genuine reviews." },
    { step: "02", title: "Pick a live slot", desc: "Choose your vehicle type, wash package and add-ons, then reserve an open time slot with no phone calls." },
    { step: "03", title: "Drive in & shine", desc: "Show your booking QR code at the bay. Pay online or at the shop and earn loyalty points every visit." },
  ];
  return (
    <section id="how-it-works" className="bg-ink-50/70 py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Simple & fast" title="How BookMyWash works" subtitle="Skip the Saturday morning queue in three effortless steps." />
        <StaggerGrid className="grid gap-6 md:grid-cols-3">
          {steps.map((it) => (
            <StaggerItem key={it.step}>
              <div className="h-full rounded-3xl border border-ink-100 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                <span className="font-display text-4xl font-bold text-aqua-500/40">{it.step}</span>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{it.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}

export function WhyChooseUsSection() {
  const perks = [
    { icon: ShieldCheck, title: "Verified shops", desc: "BR & ID checked before listing." },
    { icon: Zap, title: "Real-time slots", desc: "Bay-capacity scheduling prevents clashes." },
    { icon: CheckCircle2, title: "Transparent LKR pricing", desc: "No surprise add-on fees at the bay." },
    { icon: Star, title: "Loyalty rewards", desc: "Earn points on every completed wash." },
  ];
  return (
    <section className="border-y border-ink-100 bg-ink-50/50 py-20">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <FadeIn>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-aqua-600">Why BookMyWash</p>
          <h2 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Your ride deserves a fresh start — without the guesswork.</h2>
          <p className="mt-4 text-ink-500">We vet every partner before they go live, keep pricing transparent in LKR, and prevent double bookings automatically.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {perks.map((f) => (
              <div key={f.title} className="rounded-2xl border border-ink-100 bg-white p-4 transition hover:shadow-card">
                <f.icon className="h-5 w-5 text-aqua-600" />
                <h4 className="mt-2.5 text-sm font-semibold text-ink-900">{f.title}</h4>
                <p className="mt-1 text-xs text-ink-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </FadeIn>
        <FadeIn delay={0.12} className="grid grid-cols-2 gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/services/ceramic-coating.jpg" alt="Ceramic coating" className="aspect-[3/4] w-full rounded-3xl object-cover shadow-lift" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/services/full-detailing.jpg" alt="Detailing studio" className="mt-10 aspect-[3/4] w-full rounded-3xl object-cover shadow-lift" />
        </FadeIn>
      </div>
    </section>
  );
}

export function TestimonialsSection({
  items,
}: {
  items: { id: string; title: string; subtitle: string | null; content: string; imageUrl: string | null }[];
}) {
  return (
    <section className="container-page py-20">
      <SectionHeading eyebrow="Reviews" title="Loved by Sri Lankan drivers" subtitle="Real feedback from vehicle owners who book through BookMyWash every month." />
      <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {items.map((t) => (
          <StaggerItem key={t.id}>
            <div className="flex h-full flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
              <div className="mb-3 flex gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <p className="flex-1 text-sm leading-relaxed text-ink-600">&ldquo;{t.content}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.imageUrl && <img src={t.imageUrl} alt={t.title} className="h-10 w-10 rounded-full object-cover" />}
                <div>
                  <p className="text-sm font-semibold text-ink-900">{t.title}</p>
                  <p className="text-xs text-ink-400">{t.subtitle}</p>
                </div>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}

export function PartnerCtaSection() {
  return (
    <section className="container-page pb-20">
      <FadeIn>
        <div className="bg-ink-radial grid items-center gap-8 overflow-hidden rounded-[2rem] p-8 text-white shadow-lift md:grid-cols-[1.2fr_1fr] md:p-14">
          <div>
            <Badge tone="glass" className="mb-4">For wash businesses</Badge>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Own a car wash? Grow faster with BookMyWash.</h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-200 sm:text-base">
              Get a dedicated digital storefront, manage appointments and staff, track LKR revenue and reach thousands of drivers across Sri Lanka.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/partner/register" className={buttonVariants({ variant: "accent", size: "lg" })}>
                Become a wash partner <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/partner" className={buttonVariants({ variant: "glass", size: "lg" })}>Learn more</Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shops/shinelab-colombo.jpg" alt="Partner detailing studio" className="aspect-[4/3] w-full object-cover" />
          </div>
        </div>
      </FadeIn>
    </section>
  );
}

export function FaqSection({ items }: { items: { title: string; content: string }[] }) {
  const { t } = usePrefs();
  return (
    <section className="container-page pb-24">
      <FadeIn className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-aqua-600 dark:text-aqua-400">{t.faqSupport}</p>
          <h2 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-white">{t.faqHeading}</h2>
        </div>
        <Accordion items={items.map((f) => ({ q: f.title, a: f.content }))} />
      </FadeIn>
    </section>
  );
}
