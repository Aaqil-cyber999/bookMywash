import { prisma } from "./prisma";
import { isShopOpenNow, safeJsonParse } from "./utils";

export interface ShopCardData {
  id: string;
  slug: string;
  name: string;
  city: string;
  address: string;
  coverImageUrl: string;
  logoUrl: string | null;
  ratingAvg: number;
  reviewCount: number;
  startingPrice: number;
  maxPrice: number;
  services: { name: string; categorySlug: string; categoryName: string }[];
  categorySlugs: string[];
  facilities: string[];
  latitude: number;
  longitude: number;
  isOpen: boolean;
  isVerified: boolean;
  isFeatured: boolean;
  createdAt: string;
  popularity: number;
  openingHoursJson: string;
}

export async function getPublicShops(): Promise<ShopCardData[]> {
  const shops = await prisma.shop.findMany({
    where: { status: "APPROVED", isVisible: true },
    include: {
      services: {
        where: { isActive: true },
        select: { name: true, priceLkr: true, category: { select: { slug: true, name: true } } },
      },
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return shops.map((s) => {
    const prices = s.services.map((x) => x.priceLkr);
    return {
      id: s.id,
      slug: s.slug,
      name: s.name,
      city: s.city,
      address: s.address,
      coverImageUrl: s.coverImageUrl,
      logoUrl: s.logoUrl,
      ratingAvg: s.ratingAvg,
      reviewCount: s.reviewCount,
      startingPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      services: s.services.map((x) => ({ name: x.name, categorySlug: x.category.slug, categoryName: x.category.name })),
      categorySlugs: [...new Set(s.services.map((x) => x.category.slug))],
      facilities: safeJsonParse<string[]>(s.facilitiesJson, []),
      latitude: s.latitude,
      longitude: s.longitude,
      isOpen: isShopOpenNow(s.openingHoursJson),
      isVerified: s.isVerified,
      isFeatured: s.isFeatured,
      createdAt: s.createdAt.toISOString(),
      popularity: s._count.bookings,
      openingHoursJson: s.openingHoursJson,
    };
  });
}

export async function getCategories() {
  return prisma.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { services: { where: { isActive: true, shop: { status: "APPROVED" } } } } } },
  });
}

export async function getUserFavouriteIds(userId: string | undefined | null): Promise<string[]> {
  if (!userId) return [];
  const favs = await prisma.favourite.findMany({ where: { userId }, select: { shopId: true } });
  return favs.map((f) => f.shopId);
}

export async function getCms(type: "BANNER" | "TESTIMONIAL" | "FAQ" | "CITY") {
  return prisma.cmsContent.findMany({ where: { type, isActive: true }, orderBy: { sortOrder: "asc" } });
}
