import { notFound } from "next/navigation";
import { ShopHeroBanner } from "@/components/shop/shop-hero";
import { LiveQueueCard } from "@/components/shop/live-queue-card";
import {
  ShopAboutBlock,
  ShopHoursMapBlock,
  ShopQuickTabs,
  ShopReviewsBlock,
  ShopServicesMenu,
  ShopTeamBlock,
} from "@/components/shop/shop-modern-sections";
import { ShopBookingPanel } from "@/components/marketplace/shop-booking-panel";
import { Accordion } from "@/components/ui/accordion";
import { FadeIn } from "@/components/ui/motion";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { fetchGoogleMapsRating } from "@/lib/google-places";
import { isShopOpenNow, safeJsonParse } from "@/lib/utils";
import type { OpeningHours } from "@/lib/availability";

export const dynamic = "force-dynamic";

export default async function ShopProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getSession();
  const shop = await prisma.shop.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      services: { where: { isActive: true }, include: { category: true }, orderBy: { priceLkr: "asc" } },
      employees: { where: { isAvailable: true } },
      reviews: { include: { customer: { select: { name: true, avatarUrl: true } } }, orderBy: { createdAt: "desc" }, take: 12 },
    },
  });
  if (!shop || shop.status !== "APPROVED") notFound();

  const fav = session
    ? await prisma.favourite.findUnique({ where: { userId_shopId: { userId: session.userId, shopId: shop.id } } })
    : null;
  const googleRating = await fetchGoogleMapsRating(shop.name, shop.address);
  const displayRating = googleRating?.rating ?? shop.ratingAvg;
  const displayReviewCount = googleRating?.userRatingsTotal ?? shop.reviewCount;
  const isOpen = isShopOpenNow(shop.openingHoursJson);
  const hours = safeJsonParse<OpeningHours>(shop.openingHoursJson, {});
  const facilities = safeJsonParse<string[]>(shop.facilitiesJson, []);
  const gallery = shop.images.length ? shop.images.map((i) => i.url) : [shop.coverImageUrl];

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white dark:bg-[#060a14]">
      {/* Pull full-bleed photo flush to top edge behind floating glass navbar */}
      <div className="-mt-[80px]">
        <ShopHeroBanner
          shopId={shop.id}
          name={shop.name}
          address={shop.address}
          city={shop.city}
          latitude={shop.latitude}
          longitude={shop.longitude}
          isOpen={isOpen}
          isVerified={shop.isVerified}
          rating={displayRating}
          reviewCount={displayReviewCount}
          images={gallery}
          favourited={!!fav}
        />
      </div>

      <ShopQuickTabs />

      <div className="container-page grid min-w-0 gap-10 py-10 pb-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-20">
        <div className="min-w-0 space-y-12">
          <LiveQueueCard
            shopId={shop.id}
            shopName={shop.name}
            services={shop.services.map((s) => ({ id: s.id, name: s.name }))}
          />
          <ShopServicesMenu
            shopSlug={shop.slug}
            services={shop.services.map((s) => ({
              id: s.id,
              name: s.name,
              description: s.description,
              priceLkr: s.priceLkr,
              durationMinutes: s.durationMinutes,
              imageUrl: s.imageUrl,
              categoryName: s.category.name,
            }))}
          />
          <ShopHoursMapBlock
            name={shop.name}
            hours={hours}
            latitude={shop.latitude}
            longitude={shop.longitude}
          />
          <ShopTeamBlock employees={shop.employees} />
          <ShopReviewsBlock
            shopName={shop.name}
            ratingAvg={displayRating}
            reviewCount={displayReviewCount}
            reviews={shop.reviews}
          />
          <ShopAboutBlock
            name={shop.name}
            description={shop.description}
            phone={shop.phone}
            email={shop.email}
            facilities={facilities}
          />
          <FadeIn>
            <section className="border-t border-ink-100 pt-10 dark:border-white/10">
              <h2 className="mb-4 font-display text-2xl font-bold text-ink-900">Good to know</h2>
              <Accordion
                items={[
                  { q: "What is the cancellation policy?", a: "Free cancellation or rescheduling up to 2 hours before your scheduled appointment time from your customer dashboard." },
                  { q: "Do I need to wait at the shop?", a: "Many partners offer air-conditioned lounges, Wi-Fi and coffee. You can also drop off your keys and return when done." },
                  { q: "How do I check in when I arrive?", a: "Show your booking reference or QR code from your confirmation page or dashboard at the reception bay." },
                ]}
              />
            </section>
          </FadeIn>
        </div>

        <div>
          <ShopBookingPanel
            shopSlug={shop.slug}
            services={shop.services.map((s) => ({
              id: s.id,
              name: s.name,
              priceLkr: s.priceLkr,
              durationMinutes: s.durationMinutes,
              vehicleTypes: safeJsonParse<string[]>(s.vehicleTypesJson, []),
            }))}
          />
        </div>
      </div>

      {/* Note: PublicLayout already renders SiteFooter, so keep no duplicate here */}
    </div>
  );
}
