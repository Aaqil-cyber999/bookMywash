import { PartnerServicesClient } from "@/components/dashboard/partner-services-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PartnerServicesPage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) return null;
  const [services, categories] = await Promise.all([
    prisma.service.findMany({ where: { shopId }, include: { category: true }, orderBy: { priceLkr: "asc" } }),
    prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <PartnerServicesClient
      services={services.map((s) => ({
        id: s.id,
        name: s.name,
        categoryId: s.categoryId,
        categoryName: s.category.name,
        description: s.description,
        priceLkr: s.priceLkr,
        durationMinutes: s.durationMinutes,
        isActive: s.isActive,
      }))}
      categories={categories}
    />
  );
}
