import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { getAvailableSlots } from "@/lib/availability";

export async function GET(req: NextRequest) {
  const shopId = req.nextUrl.searchParams.get("shopId");
  const date = req.nextUrl.searchParams.get("date");
  const duration = Number(req.nextUrl.searchParams.get("duration") ?? 60);
  const excludeBookingId = req.nextUrl.searchParams.get("excludeBookingId") ?? undefined;
  if (!shopId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return fail("shopId and valid date (YYYY-MM-DD) are required");
  }
  const result = await getAvailableSlots(shopId, date, Math.max(15, Math.min(600, duration)), { excludeBookingId });
  return ok(result);
}
