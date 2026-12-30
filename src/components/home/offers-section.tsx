import Link from "next/link";
import { Tag } from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/ui/motion";
import { SectionHeading } from "./section-heading";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  content: string;
  imageUrl: string | null;
  metadataJson: string;
}

export function OffersSection({ banners }: { banners: BannerItem[] }) {
  return (
    <section id="offers" className="bg-ink-radial py-20 text-white">
      <div className="container-page">
        <SectionHeading
          dark
          eyebrow="Limited time"
          title="Special offers & discounts"
          subtitle="Apply these promo codes during checkout and save on your next wash or detailing package."
        />
        <StaggerGrid className="grid gap-6 md:grid-cols-3">
          {banners.map((b) => {
            let cta = "/explore";
            try {
              cta = JSON.parse(b.metadataJson).cta ?? "/explore";
            } catch {}
            return (
              <StaggerItem key={b.id}>
                <Link
                  href={cta}
                  className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 p-6 transition duration-300 hover:-translate-y-1"
                >
                  {b.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.imageUrl} alt={b.title} className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/65 to-transparent" />
                  <div className="relative">
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-aqua-400 px-3 py-1 text-xs font-bold text-ink-950">
                      <Tag className="h-3.5 w-3.5" /> {b.content}
                    </span>
                    <h3 className="font-display text-xl font-bold">{b.title}</h3>
                    {b.subtitle && <p className="mt-1.5 text-sm text-ink-200">{b.subtitle}</p>}
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
