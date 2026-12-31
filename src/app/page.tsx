import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HeroSection } from "@/components/home/hero-section";
import { BentoShowcase } from "@/components/home/bento-showcase";
import { ServicesStrip, StudioRail } from "@/components/home/modern-rails";
import { DualSpotlightBand, EditorialMetricsBand } from "@/components/home/editorial-bands";
import { FaqSection } from "@/components/home/info-sections";
import { getCategories, getCms, getPublicShops } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [shops, categories, faqs, cities] = await Promise.all([
    getPublicShops(),
    getCategories(),
    getCms("FAQ"),
    getCms("CITY"),
  ]);

  const featured = shops.filter((s) => s.isFeatured).slice(0, 3);
  const topRated = [...shops].sort((a, b) => b.ratingAvg - a.ratingAvg);
  const cityNames = cities.length ? cities.map((c) => c.title) : ["Colombo", "Nugegoda", "Dehiwala", "Maharagama", "Kandy", "Galle", "Negombo"];

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#060a14]">
      <SiteHeader transparent />
      <HeroSection cities={cityNames} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <BentoShowcase shops={featured.length >= 3 ? featured : shops.slice(0, 3)} />
      <ServicesStrip categories={categories} />
      <EditorialMetricsBand />
      <StudioRail title="Top-rated in Sri Lanka" shops={topRated} href="/explore?sort=rating" />
      <DualSpotlightBand />
      <FaqSection items={faqs.slice(0, 5)} />
      <SiteFooter />
    </div>
  );
}
