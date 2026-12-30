import { PartnerProfileClient } from "@/components/dashboard/partner-profile-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PartnerProfilePage() {
  const user = (await getCurrentUser())!;
  const shopId = user.shopOwner?.shops[0]?.id;
  if (!shopId) return null;
  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!shop) return null;

  return (
    <PartnerProfileClient
      shop={{
        name: shop.name,
        description: shop.description,
        phone: shop.phone,
        email: shop.email,
        address: shop.address,
        city: shop.city,
        coverImageUrl: shop.coverImageUrl,
        bayCount: shop.bayCount,
        isVisible: shop.isVisible,
        facilities: safeJsonParse<string[]>(shop.facilitiesJson, []),
      }}
      images={shop.images.map((i) => ({ id: i.id, url: i.url }))}
    />
  );
}
