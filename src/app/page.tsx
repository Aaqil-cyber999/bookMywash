import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HeroSection } from "@/components/home/hero-section";
import { ServicesSection } from "@/components/home/services-section";
import { ShopShowcase } from "@/components/home/shop-showcase";
import { OffersSection } from "@/components/home/offers-section";
import {
  FaqSection,
  HowItWorksSection,
  PartnerCtaSection,
  TestimonialsSection,
  WhyChooseUsSection,
} from "@/components/home/info-sections";
import { getSession } from "@/lib/auth";
import { getCategories, getCms, getPublicShops, getUserFavouriteIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, shops, categories, banners, testimonials, faqs, cities] = await Promise.all([
    getSession(),
    getPublicShops(),
    getCategories(),
    getCms("BANNER"),
    getCms("TESTIMONIAL"),
    getCms("FAQ"),
    getCms("CITY"),
  ]);
  const favIds = await getUserFavouriteIds(session?.userId);

  const featured = shops.filter((s) => s.isFeatured).slice(0, 6);
  const topRated = [...shops].sort((a, b) => b.ratingAvg - a.ratingAvg).slice(0, 3);
  const nearColombo = shops.filter((s) => ["Colombo", "Nugegoda", "Dehiwala"].includes(s.city)).slice(0, 3);
  const detailing = shops
    .filter((s) => s.categorySlugs.includes("ceramic-coating") || s.categorySlugs.includes("paint-polishing"))
    .slice(0, 3);
  const recent = [...shops].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const cityNames = cities.length ? cities.map((c) => c.title) : ["Colombo", "Nugegoda", "Dehiwala", "Maharagama", "Kandy", "Galle", "Negombo"];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader transparent />
      <HeroSection cities={cityNames} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <ServicesSection categories={categories} />
      <ShopShowcase eyebrow="Hand-picked partners" title="Featured car wash shops" subtitle="Verified studios and family-run washes known for consistently spotless results." shops={featured} favIds={favIds} href="/explore" ctaLabel="Explore all shops" muted />
      <ShopShowcase eyebrow="Customer favourites" title="Top-rated service providers" subtitle="Ranked by verified customer reviews across quality, punctuality and value." shops={topRated} favIds={favIds} href="/explore?sort=rating" ctaLabel="See leaderboard" />
      <OffersSection banners={banners} />
      <ShopShowcase eyebrow="Colombo & suburbs" title="Shops near your location" subtitle="Quick washes and full detailing studios across Colombo, Nugegoda and Dehiwala." shops={nearColombo} favIds={favIds} href="/explore?view=map" ctaLabel="Open map view" />
      <ShopShowcase eyebrow="Showroom craft" title="Premium detailing centres" subtitle="Climate-controlled bays for paint correction, ceramic coating and concours finishes." shops={detailing} favIds={favIds} href="/explore?category=ceramic-coating" ctaLabel="View studios" muted />
      <HowItWorksSection />
      <ShopShowcase eyebrow="Fresh on BookMyWash" title="Recently added shops" subtitle="Welcome the newest independent vehicle care businesses joining our marketplace." shops={recent} favIds={favIds} />
      <WhyChooseUsSection />
      <TestimonialsSection items={testimonials} />
      <PartnerCtaSection />
      <FaqSection items={faqs} />
      <SiteFooter />
    </div>
  );
}
