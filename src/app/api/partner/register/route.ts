import { cookies } from "next/headers";
import { fail, ok, parseBody } from "@/lib/api";
import { createSessionToken, hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { notify, notifyAdmins } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { partnerRegisterSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const { data, error } = await parseBody(req, partnerRegisterSchema);
  if (error || !data) return error!;

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return fail("An account with this email already exists", 409);

  let slug = slugify(data.businessName);
  const slugTaken = await prisma.shop.findUnique({ where: { slug } });
  if (slugTaken) slug = `${slug}-${Date.now().toString().slice(-4)}`;

  const referralCode =
    data.ownerName.replace(/[^a-zA-Z]/g, "").slice(0, 5).toUpperCase().padEnd(3, "P") +
    Math.floor(1000 + Math.random() * 9000);

  const user = await prisma.user.create({
    data: {
      name: data.ownerName,
      email: data.email,
      phone: data.phone,
      passwordHash: await hashPassword(data.password),
      role: "SHOP_OWNER",
      referralCode,
      shopOwner: {
        create: {
          businessRegNo: data.businessRegNo,
          nicNumber: data.nicNumber || null,
        },
      },
    },
    include: { shopOwner: true },
  });

  const galleryUrls = [data.coverImageUrl, ...data.galleryUrls.filter(Boolean)];
  const shop = await prisma.shop.create({
    data: {
      ownerId: user.shopOwner!.id,
      name: data.businessName,
      slug,
      description: data.description,
      logoUrl: data.logoUrl || null,
      coverImageUrl: data.coverImageUrl,
      phone: data.phone,
      email: data.email,
      address: data.address,
      city: data.city,
      district: data.city,
      latitude: data.latitude,
      longitude: data.longitude,
      openingHoursJson: JSON.stringify(data.openingHours),
      facilitiesJson: JSON.stringify(data.facilities),
      bayCount: data.bayCount,
      status: "PENDING",
      isVerified: false,
      images: {
        create: galleryUrls.map((url, idx) => ({ url, sortOrder: idx })),
      },
      services: {
        create: data.services.map((s) => ({
          categoryId: s.categoryId,
          name: s.name,
          description: `${s.name} offered by ${data.businessName}.`,
          priceLkr: s.priceLkr,
          durationMinutes: s.durationMinutes,
          vehicleTypesJson: JSON.stringify(["CAR", "SUV", "VAN"]),
          isActive: true,
        })),
      },
    },
  });

  await notify(user.id, "Application submitted!", `${data.businessName} is pending super-admin verification. We'll notify you once approved.`, "SYSTEM", "/partner/dashboard");
  await notifyAdmins("New shop pending approval", `${data.businessName} (${data.city}) applied to join BookMyWash.`, "/admin/shops");

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: "SHOP_OWNER",
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return ok({ shop: { id: shop.id, slug: shop.slug, status: shop.status } }, 201);
}
