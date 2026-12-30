import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ShopCard } from "@/components/marketplace/shop-card";
import { SectionHeading } from "./section-heading";
import type { ShopCardData } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function ShopShowcase({
  eyebrow,
  title,
  subtitle,
  shops,
  favIds,
  href,
  ctaLabel,
  muted = false,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  shops: ShopCardData[];
  favIds: string[];
  href?: string;
  ctaLabel?: string;
  muted?: boolean;
}) {
  const favSet = new Set(favIds);
  return (
    <section className={cn("py-20", muted && "bg-ink-50/70")}>
      <div className="container-page">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          action={
            href && ctaLabel ? (
              <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-500 hover:underline">
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : undefined
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map((s, i) => (
            <ShopCard key={s.id} shop={s} favourite={favSet.has(s.id)} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
