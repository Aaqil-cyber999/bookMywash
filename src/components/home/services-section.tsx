import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DynamicIcon } from "@/components/ui/dynamic-icon";
import { StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { SectionHeading } from "./section-heading";

interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  icon: string;
  _count: { services: number };
}

export function ServicesSection({ categories }: { categories: CategoryItem[] }) {
  return (
    <section className="container-page py-20">
      <SectionHeading
        eyebrow="Browse by service"
        title="Popular car wash services"
        subtitle="From a quick 30-minute rinse to full 9H ceramic coating — pick what your ride needs."
        action={
          <Link href="/services" className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-500 hover:underline">
            All 12 services <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
      <StaggerGrid className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.slice(0, 8).map((c) => (
          <StaggerItem key={c.id}>
            <Link
              href={`/explore?category=${c.slug}`}
              className="group relative block overflow-hidden rounded-2xl border border-ink-100 bg-ink-950 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-aqua-400/20 text-aqua-300 backdrop-blur">
                  <DynamicIcon name={c.icon} className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold sm:text-base">{c.name}</h3>
                <p className="text-xs text-ink-300">{c._count.services} providers</p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}
