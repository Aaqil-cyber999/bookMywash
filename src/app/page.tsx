import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HeroSection } from "@/components/home/hero-section";
import { BentoShowcase } from "@/components/home/bento-showcase";
import { ServicesStrip, StudioRail } from "@/components/home/modern-rails";
import { DualSpotlightBand, EditorialMetricsBand } from "@/components/home/editorial-bands";
import { FaqSection } from "@/components/home/info-sections";
import { getCategories, getCms, getPublicShops } from "@/lib/queries";

export const dynamic = "force-dynamic";

const DEFAULT_FAQS = [
  {
    title: "How do I book a car wash on BookMyWash.lk?",
    content: "Search by your city or studio, pick a wash service and available time slot, and confirm in seconds. You can also take a live queue ticket directly on participating studio pages.",
  },
  {
    title: "Do I have to pay online before visiting?",
    content: "No — you can choose to pay at the shop when you arrive, or pay online where supported. All prices are shown upfront in LKR with no hidden fees.",
  },
  {
    title: "Can I cancel or reschedule my booking?",
    content: "Yes, free cancellation or rescheduling is available up to 2 hours before your scheduled appointment time from your account dashboard.",
  },
  {
    title: "How does the live queue ticket work?",
    content: "On any studio page, check the live 'Now serving' ticket and estimated wait time, then tap 'Take queue ticket' to reserve your spot in line from your phone.",
  },
  {
    title: "How do I list my car wash studio?",
    content: "Tap 'For Business' or 'Register your shop' to reach our onboarding team directly on WhatsApp or phone (077 956 026). We help set up your photos, services, and LKR pricing.",
  },
];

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
  const faqItems = faqs.length ? faqs.slice(0, 5) : DEFAULT_FAQS;

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#060a14]">
      <SiteHeader transparent />
      <HeroSection cities={cityNames} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <BentoShowcase shops={featured.length >= 3 ? featured : shops.slice(0, 3)} />
      <ServicesStrip categories={categories} />
      <EditorialMetricsBand />
      <StudioRail title="Top-rated in Sri Lanka" shops={topRated} href="/explore?sort=rating" />
      <DualSpotlightBand />
      <FaqSection items={faqItems} />
      <SiteFooter />
    </div>
  );
}
