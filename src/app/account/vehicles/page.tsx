import { VehiclesClient } from "@/components/dashboard/vehicles-client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccountVehiclesPage() {
  const user = (await getCurrentUser())!;
  const vehicles = await prisma.vehicle.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return <VehiclesClient vehicles={vehicles} />;
}
