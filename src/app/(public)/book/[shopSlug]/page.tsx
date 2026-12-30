import { notFound } from "next/navigation";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ shopSlug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { shopSlug } = await params;
  const sp = await searchParams;

  const shop = await prisma.shop.findUnique({
    where: { slug: shopSlug },
    include: { services: { where: { isActive: true }, orderBy: { priceLkr: "asc" } } },
  });
  if (!shop || shop.status !== "APPROVED") notFound();

  const user = await getCurrentUser();
  const vehicles = user
    ? await prisma.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })
    : [];

  return (
    <div className="min-h-screen bg-ink-50/50 pb-20">
      <BookingWizard
        shop={{
          id: shop.id,
          slug: shop.slug,
          name: shop.name,
          city: shop.city,
          address: shop.address,
          coverImageUrl: shop.coverImageUrl,
        }}
        services={shop.services.map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description,
          priceLkr: s.priceLkr,
          durationMinutes: s.durationMinutes,
          vehicleTypes: safeJsonParse<string[]>(s.vehicleTypesJson, []),
          addons: safeJsonParse<{ id: string; name: string; priceLkr: number; durationMinutes: number }[]>(s.addonsJson, []),
        }))}
        user={
          user
            ? {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                loyaltyPoints: user.loyaltyPoints,
              }
            : null
        }
        vehicles={vehicles}
        initial={{ serviceId: sp.service, vehicle: sp.vehicle, date: sp.date }}
      />
    </div>
  );
}
