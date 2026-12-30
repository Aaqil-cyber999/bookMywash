import { prisma } from "./prisma";
import { safeJsonParse, timeToMinutes, minutesToTime } from "./utils";

export type OpeningHours = Record<
  string,
  { open: string; close: string; closed?: boolean }
>;

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const ACTIVE_BOOKING_STATUSES = ["PENDING", "CONFIRMED", "IN_PROGRESS"];

export interface SlotInfo {
  time: string;
  available: boolean;
  remaining: number;
  reason?: "PAST" | "FULL" | "BLOCKED" | "CLOSING";
}

function dayKeyFor(date: string): string {
  // Interpret YYYY-MM-DD as a local calendar date (no timezone shift)
  const [y, m, d] = date.split("-").map(Number);
  return DAY_KEYS[new Date(y, m - 1, d).getDay()];
}

export function todayLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Compute genuinely available slots for a shop on a date for a given
 * service duration. A slot is available when:
 *  - it lies within opening hours and the service finishes before closing,
 *  - it is not in the past,
 *  - it does not overlap a blocked period,
 *  - the number of overlapping active bookings is below the shop's bay capacity.
 */
export async function getAvailableSlots(
  shopId: string,
  date: string,
  durationMinutes: number,
  options: { excludeBookingId?: string } = {}
): Promise<{ closed: boolean; slots: SlotInfo[]; hours?: { open: string; close: string } }> {
  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { openingHoursJson: true, bayCount: true },
  });
  if (!shop) return { closed: true, slots: [] };

  const hours = safeJsonParse<OpeningHours>(shop.openingHoursJson, {});
  const day = hours[dayKeyFor(date)];
  if (!day || day.closed) return { closed: true, slots: [] };

  const [bookings, blocked] = await Promise.all([
    prisma.booking.findMany({
      where: {
        shopId,
        appointmentDate: date,
        status: { in: ACTIVE_BOOKING_STATUSES },
        ...(options.excludeBookingId ? { id: { not: options.excludeBookingId } } : {}),
      },
      select: { startTime: true, endTime: true },
    }),
    prisma.blockedSlot.findMany({
      where: { shopId, date },
      select: { startTime: true, endTime: true },
    }),
  ]);

  const openM = timeToMinutes(day.open);
  const closeM = timeToMinutes(day.close);
  const now = new Date();
  const isToday = date === todayLocal();
  const nowM = now.getHours() * 60 + now.getMinutes();
  const capacity = Math.max(1, shop.bayCount);

  const slots: SlotInfo[] = [];
  for (let start = openM; start < closeM; start += 30) {
    const end = start + durationMinutes;
    const time = minutesToTime(start);
    if (end > closeM) {
      slots.push({ time, available: false, remaining: 0, reason: "CLOSING" });
      continue;
    }
    if (isToday && start <= nowM + 30) {
      slots.push({ time, available: false, remaining: 0, reason: "PAST" });
      continue;
    }
    const isBlocked = blocked.some((b) =>
      overlaps(start, end, timeToMinutes(b.startTime), timeToMinutes(b.endTime))
    );
    if (isBlocked) {
      slots.push({ time, available: false, remaining: 0, reason: "BLOCKED" });
      continue;
    }
    const concurrent = bookings.filter((b) =>
      overlaps(start, end, timeToMinutes(b.startTime), timeToMinutes(b.endTime))
    ).length;
    const remaining = capacity - concurrent;
    slots.push({
      time,
      available: remaining > 0,
      remaining: Math.max(0, remaining),
      reason: remaining > 0 ? undefined : "FULL",
    });
  }

  return { closed: false, slots, hours: { open: day.open, close: day.close } };
}

export async function isSlotAvailable(
  shopId: string,
  date: string,
  startTime: string,
  durationMinutes: number,
  excludeBookingId?: string
): Promise<boolean> {
  const { closed, slots } = await getAvailableSlots(shopId, date, durationMinutes, {
    excludeBookingId,
  });
  if (closed) return false;
  return slots.some((s) => s.time === startTime && s.available);
}
