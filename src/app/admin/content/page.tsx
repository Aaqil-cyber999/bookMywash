import { AdminContentClient } from "@/components/dashboard/admin-content-client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [coupons, cms] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { code: "asc" } }),
    prisma.cmsContent.findMany({ orderBy: [{ type: "asc" }, { sortOrder: "asc" }] }),
  ]);
  return <AdminContentClient coupons={coupons} cms={cms} />;
}
