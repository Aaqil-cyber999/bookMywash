import { prisma } from "./prisma";

export const DEFAULT_COMMISSION_RATE = 10;
export const CANCELLATION_WINDOW_HOURS = 2;
export const LOYALTY_EARN_PER_LKR = 100; // 1 point per LKR 100 spent
export const LOYALTY_MAX_REDEEM_RATIO = 0.2; // max 20% of subtotal
export const REFERRAL_BONUS_POINTS = 250;

export async function getSetting(key: string, fallback: string): Promise<string> {
  const row = await prisma.platformSetting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function getGlobalCommissionRate(): Promise<number> {
  const v = await getSetting("commission_rate", String(DEFAULT_COMMISSION_RATE));
  const n = Number(v);
  return Number.isFinite(n) ? n : DEFAULT_COMMISSION_RATE;
}

export async function getEffectiveCommissionRate(shopId: string): Promise<number> {
  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { commissionRate: true },
  });
  if (shop?.commissionRate != null) return shop.commissionRate;
  return getGlobalCommissionRate();
}

export function splitCommission(totalLkr: number, rate: number) {
  const commissionLkr = Math.round((totalLkr * rate) / 100);
  return { commissionLkr, shopEarningsLkr: totalLkr - commissionLkr };
}

export function hoursUntil(date: string, time: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const appt = new Date(y, m - 1, d, hh, mm);
  return (appt.getTime() - Date.now()) / 36e5;
}

export function canCustomerModify(date: string, time: string, status: string) {
  return (
    ["PENDING", "CONFIRMED"].includes(status) &&
    hoursUntil(date, time) >= CANCELLATION_WINDOW_HOURS
  );
}

export async function validateCoupon(code: string, subtotal: number) {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!coupon || !coupon.isActive) return { ok: false as const, error: "Coupon not found or inactive" };
  if (coupon.expiresAt < new Date()) return { ok: false as const, error: "This coupon has expired" };
  if (coupon.usedCount >= coupon.maxUses) return { ok: false as const, error: "Coupon usage limit reached" };
  if (subtotal < coupon.minOrderLkr)
    return {
      ok: false as const,
      error: `Minimum order of LKR ${coupon.minOrderLkr.toLocaleString()} required`,
    };
  const discount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : Math.min(coupon.discountValue, subtotal);
  return { ok: true as const, coupon, discount };
}
