import { cookies } from "next/headers";
import { fail, ok, parseBody } from "@/lib/api";
import { createSessionToken, hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { REFERRAL_BONUS_POINTS } from "@/lib/platform";
import { notify } from "@/lib/notify";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, registerSchema);
  if (error || !data) return error!;

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return fail("An account with this email already exists", 409);

  const referralCode =
    data.name.replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase().padEnd(3, "X") +
    Math.floor(1000 + Math.random() * 9000);

  let referrer = null;
  if (data.referralCode) {
    referrer = await prisma.user.findUnique({ where: { referralCode: data.referralCode.toUpperCase() } });
  }

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash: await hashPassword(data.password),
      role: "CUSTOMER",
      referralCode,
      referredBy: referrer?.id ?? null,
      loyaltyPoints: referrer ? REFERRAL_BONUS_POINTS : 0,
      customerProfile: { create: { defaultCity: "Colombo" } },
    },
  });

  if (referrer) {
    await prisma.user.update({
      where: { id: referrer.id },
      data: { loyaltyPoints: { increment: REFERRAL_BONUS_POINTS } },
    });
    await notify(referrer.id, "Referral bonus earned!", `${data.name} joined using your code. +${REFERRAL_BONUS_POINTS} loyalty points added.`, "OFFER", "/account");
  }

  await notify(user.id, "Welcome to BookMyWash!", "Use promo code WELCOME10 for 10% off your first booking.", "OFFER", "/explore");

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: "CUSTOMER",
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return ok({ user: { id: user.id, name: user.name, email: user.email, role: user.role } }, 201);
}
