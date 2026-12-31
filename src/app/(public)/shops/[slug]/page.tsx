import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Mail, MapPin, Navigation, Phone, Star } from "lucide-react";
import { FavouriteButton } from "@/components/marketplace/shop-card";
import { ShopBookingPanel } from "@/components/marketplace/shop-booking-panel";
import { ShopFacilitiesAndTeam, ShopGallery, ShopHoursMapSection, ShopReviewsSection, ShopServicesSection } from "@/components/shop/shop-sections";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/card";
import { GoogleRatingBadge } from "@/components/ui/google-rating";
import { FadeIn } from "@/components/ui/motion";
import { fetchGoogleMapsRating } from "@/lib/google-places";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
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

  const fav = session ? await prisma.favourite.findUnique({ where: { userId_shopId: { userId: session.userId, shopId: shop.id } } }) : null;
  const googleRating = await fetchGoogleMapsRating(shop.name, shop.address);
  const displayRating = googleRating?.rating ?? shop.ratingAvg;
  const displayReviewCount = googleRating?.userRatingsTotal ?? shop.reviewCount;
  const isOpen = isShopOpenNow(shop.openingHoursJson);
  const hours = safeJsonParse<OpeningHours>(shop.openingHoursJson, {});
  const facilities = safeJsonParse<string[]>(shop.facilitiesJson, []);
  const gallery = shop.images.length ? shop.images.map((i) => i.url) : [shop.coverImageUrl];

  return (
    <div className="bg-ink-50/40 pb-20">
      <div className="container-page pt-6">
        <div className="mb-4 flex items-center gap-2 text-xs text-ink-400">
          <Link href="/" className="hover:text-ink-900">Home</Link> /
          <Link href="/explore" className="hover:text-ink-900">Explore</Link> /
          <span className="text-ink-700">{shop.name}</span>
        </div>

        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone={isOpen ? "green" : "neutral"}>{isOpen ? "Open now" : "Closed"}</Badge>
              {shop.isVerified && <Badge tone="blue"><BadgeCheck className="h-3.5 w-3.5" /> Verified partner</Badge>}
              {shop.isFeatured && <Badge tone="aqua">Featured</Badge>}
            </div>
            <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">{shop.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
              <GoogleRatingBadge rating={displayRating} count={displayReviewCount} />
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {shop.address}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FavouriteButton shopId={shop.id} initial={!!fav} className="border border-ink-200" />
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-800 hover:bg-ink-50">
              <Navigation className="h-4 w-4 text-aqua-600" /> Directions
            </a>
          </div>
        </div>

        <ShopGallery name={shop.name} images={gallery} />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-10">
            <FadeIn>
              <section className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-ink-900">About {shop.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">{shop.description}</p>
                <div className="mt-6 flex flex-wrap gap-6 border-t border-ink-100 pt-5 text-sm text-ink-600">
                  <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-aqua-600" /> {shop.phone}</span>
                  <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-aqua-600" /> {shop.email}</span>
                </div>
              </section>
            </FadeIn>
            <ShopServicesSection shopSlug={shop.slug} services={shop.services.map((s) => ({ id: s.id, name: s.name, description: s.description, priceLkr: s.priceLkr, durationMinutes: s.durationMinutes, imageUrl: s.imageUrl, categoryName: s.category.name }))} />
            <ShopFacilitiesAndTeam facilities={facilities} employees={shop.employees} />
            <ShopHoursMapSection name={shop.name} hours={hours} latitude={shop.latitude} longitude={shop.longitude} />
            <ShopReviewsSection shopName={shop.name} ratingAvg={shop.ratingAvg} reviewCount={shop.reviewCount} reviews={shop.reviews} />
            <FadeIn>
              <h2 className="mb-4 font-display text-xl font-bold text-ink-900">Good to know</h2>
              <Accordion items={[
                { q: "What is the cancellation policy?", a: "Free cancellation or rescheduling up to 2 hours before your scheduled appointment time from your customer dashboard." },
                { q: "Do I need to wait at the shop?", a: "Many partners offer air-conditioned lounges, Wi-Fi and coffee. You can also drop off your keys and return when done." },
                { q: "How do I check in when I arrive?", a: "Show your booking reference or QR code from your confirmation page or dashboard at the reception bay." },
              ]} />
            </FadeIn>
          </div>
          <div>
            <ShopBookingPanel shopSlug={shop.slug} services={shop.services.map((s) => ({ id: s.id, name: s.name, priceLkr: s.priceLkr, durationMinutes: s.durationMinutes, vehicleTypes: safeJsonParse<string[]>(s.vehicleTypesJson, []) }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
