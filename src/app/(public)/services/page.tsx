import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { BackButton } from "@/components/ui/back-button";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const categories = await getCategories();
  return (
    <div className="container-page py-12">
      <BackButton fallbackHref="/" className="mb-6" />
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-aqua-600">All 12 categories</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Vehicle wash &amp; detailing services</h1>
        <p className="mt-3 text-ink-500">
          Explore every service offered across BookMyWash partners in Sri Lanka and compare shops near you.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/explore?category=${c.slug}`}
            className="group overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="relative aspect-[3/2] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute left-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-aqua-700 shadow backdrop-blur">
                <DynamicIcon name={c.icon} className="h-5 w-5" />
              </div>
            </div>
            <div className="p-5">
              <h2 className="text-lg font-bold text-ink-900">{c.name}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{c.description}</p>
              <div className="mt-4 flex items-center justify-between text-sm font-semibold">
                <span className="text-ink-400">{c._count.services} active listings</span>
                <span className="inline-flex items-center gap-1 text-electric-500">
                  Browse shops <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
